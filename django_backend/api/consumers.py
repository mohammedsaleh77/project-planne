import json
import logging
from channels.generic.websocket import AsyncWebsocketConsumer
from channels.db import database_sync_to_async
from rest_framework_simplejwt.tokens import AccessToken
from django.contrib.auth import get_user_model

User = get_user_model()
logger = logging.getLogger(__name__)


class NotificationConsumer(AsyncWebsocketConsumer):
    """
    WebSocket consumer for real-time notifications.
    
    Connection flow:
    1. Client connects to ws://host/ws/notifications/?token=<JWT>
    2. Consumer validates the JWT token
    3. If valid, joins the user's private notification group
    4. Listens for 'notification.send' events and pushes them to the client
    5. On disconnect, leaves the group
    
    Group naming: notifications_<user_id>
    """

    async def connect(self):
        """Validate JWT and join user-specific notification group."""
        try:
            # Extract token from query string
            query_string = self.scope.get('query_string', b'').decode()
            params = dict(p.split('=') for p in query_string.split('&') if '=' in p)
            token_str = params.get('token', '')

            if not token_str:
                logger.warning("WebSocket connection rejected: no token provided")
                await self.close(code=4001)
                return

            # Validate JWT and get user
            user = await self.get_user_from_token(token_str)
            if user is None:
                logger.warning("WebSocket connection rejected: invalid token")
                await self.close(code=4001)
                return

            self.user = user
            self.group_name = f"notifications_{user.id}"

            # Join user-specific group
            await self.channel_layer.group_add(self.group_name, self.channel_name)
            await self.accept()

            logger.info(f"WebSocket connected: user={user.email} group={self.group_name}")

            # Send unread notification count on connect
            unread_count = await self.get_unread_count(user)
            await self.send(text_data=json.dumps({
                'type': 'connection_established',
                'unread_count': unread_count,
                'message': 'Connected to real-time notifications'
            }))

        except Exception as e:
            logger.error(f"WebSocket connect error: {e}")
            await self.close(code=4000)

    async def disconnect(self, close_code):
        """Leave the group on disconnect."""
        if hasattr(self, 'group_name'):
            await self.channel_layer.group_discard(self.group_name, self.channel_name)
            logger.info(f"WebSocket disconnected: user={getattr(self, 'user', 'unknown')} code={close_code}")

    async def receive(self, text_data):
        """
        Handle messages from client.
        Supports: mark_read, ping
        """
        try:
            data = json.loads(text_data)
            msg_type = data.get('type')

            if msg_type == 'ping':
                await self.send(text_data=json.dumps({'type': 'pong'}))

            elif msg_type == 'mark_read':
                notification_id = data.get('notification_id')
                if notification_id:
                    await self.mark_notification_read(notification_id)
                    unread_count = await self.get_unread_count(self.user)
                    await self.send(text_data=json.dumps({
                        'type': 'notification_marked_read',
                        'notification_id': notification_id,
                        'unread_count': unread_count
                    }))

        except json.JSONDecodeError:
            pass
        except Exception as e:
            logger.error(f"WebSocket receive error: {e}")

    # ============================================================
    # Group event handlers (called by channel_layer.group_send)
    # ============================================================

    async def notification_send(self, event):
        """
        Receive a notification from the channel layer and forward to WebSocket.
        Called when server does: channel_layer.group_send(group_name, {...})
        """
        await self.send(text_data=json.dumps({
            'type': 'new_notification',
            'notification': event.get('notification'),
        }))

    # ============================================================
    # Database helpers (run in thread pool via database_sync_to_async)
    # ============================================================

    @database_sync_to_async
    def get_user_from_token(self, token_str):
        """Validate JWT token and return the user, or None."""
        try:
            access_token = AccessToken(token_str)
            user_id = access_token['user_id']
            return User.objects.get(id=user_id)
        except Exception:
            return None

    @database_sync_to_async
    def get_unread_count(self, user):
        """Get the count of unread notifications for a user."""
        from api.models import Notification
        return Notification.objects.filter(user=user, is_read=False).count()

    @database_sync_to_async
    def mark_notification_read(self, notification_id):
        """Mark a specific notification as read."""
        from api.models import Notification
        Notification.objects.filter(
            id=notification_id, user=self.user
        ).update(is_read=True)
