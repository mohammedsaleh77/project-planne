import random
import requests
import json
import os
import logging
from rest_framework import viewsets, views, status, generics
from rest_framework.permissions import AllowAny, IsAuthenticated
from rest_framework.response import Response
from rest_framework.throttling import AnonRateThrottle, UserRateThrottle
from django.db.models import Count, Q
from django.utils import timezone
from django.core.mail import send_mail       # ✅ Email sending
from django.conf import settings             # ✅ Access settings
from datetime import timedelta
from .models import User, Project, Task, ActivityLog, Notification, TeamInvite, ProjectMember, Workspace, WorkspaceMember
from .serializers import (
    UserSerializer, ProjectSerializer, TaskSerializer,
    ActivityLogSerializer, RegisterSerializer, NotificationSerializer,
    TeamMemberSerializer, TeamInviteSerializer, SendInviteSerializer,
    UpdateMemberRoleSerializer, WorkspaceSerializer
)

logger = logging.getLogger(__name__)


# ============================================================
# ✅ Custom Throttle Classes
# ============================================================
class LoginRateThrottle(AnonRateThrottle):
    """Strict rate limit for login attempts: 5/minute per IP."""
    scope = 'login'


class RegisterRateThrottle(AnonRateThrottle):
    """Strict rate limit for registration: 3/minute per IP."""
    scope = 'register'


# ============================================================
# ✅ WebSocket Notification Helper
# ============================================================
def notify_user(user, content, notification_type='info', entity_type=None, entity_id=None):
    """
    Create a Notification in the database AND push it to the user's
    WebSocket channel group in one call.

    Usage:
        notify_user(request.user, 'Task completed!', 'success', 'task', task.id)
    """
    notification = Notification.objects.create(
        user=user,
        content=content,
        notification_type=notification_type,
        entity_type=entity_type,
        entity_id=str(entity_id) if entity_id else None,
    )

    # Push to WebSocket channel layer (non-blocking)
    try:
        from asgiref.sync import async_to_sync
        from channels.layers import get_channel_layer
        channel_layer = get_channel_layer()
        if channel_layer is not None:
            async_to_sync(channel_layer.group_send)(
                f'notifications_{user.id}',
                {
                    'type': 'notification.send',
                    'notification': {
                        'id': str(notification.id),
                        'content': notification.content,
                        'notification_type': notification.notification_type,
                        'entity_type': notification.entity_type,
                        'entity_id': notification.entity_id,
                        'is_read': notification.is_read,
                        'created_at': notification.created_at.isoformat(),
                    }
                }
            )
    except Exception as e:
        # WebSocket push failure should never break the main request
        logger.warning(f'WebSocket push failed for user {user.id}: {e}')

    return notification

class RegisterView(generics.CreateAPIView):
    queryset = User.objects.all()
    permission_classes = (AllowAny,)
    serializer_class = RegisterSerializer
    throttle_classes = [RegisterRateThrottle]  # ✅ Max 3 registrations/minute

    def perform_create(self, serializer):
        user = serializer.save()
        # Create a default personal workspace for the new user
        workspace = Workspace.objects.create(
            name=f"{user.name}'s Workspace",
            description="Personal workspace created automatically.",
            created_by=user
        )
        WorkspaceMember.objects.create(
            workspace=workspace,
            user=user,
            role='owner'
        )
        logger.info(f"New user {user.email} registered with default workspace {workspace.id}")


class WorkspaceViewSet(viewsets.ModelViewSet):
    serializer_class = WorkspaceSerializer
    permission_classes = [IsAuthenticated]

    def get_queryset(self):
        return Workspace.objects.filter(members__user=self.request.user).distinct().order_by('-created_at')

    def perform_create(self, serializer):
        workspace = serializer.save(created_by=self.request.user)
        WorkspaceMember.objects.create(
            workspace=workspace,
            user=self.request.user,
            role='owner'
        )
        ActivityLog.objects.create(
            user=self.request.user, action='created',
            entity_type='workspace', entity_id=workspace.id, entity_name=workspace.name,
            project_id=None  # workspace-level event, no project
        )

    @staticmethod
    def _workspace_members_response(workspace):
        """Return serialized member list for a workspace."""
        members_data = []
        for m in workspace.members.select_related('user').all():
            members_data.append({
                'id': m.user.id,
                'name': m.user.name,
                'email': m.user.email,
                'avatar': m.user.avatar,
                'role': m.role,
                'status': m.user.status,
                'joined_at': m.joined_at,
            })
        return members_data

    def retrieve(self, request, *args, **kwargs):
        """Return workspace details with members list."""
        workspace = self.get_object()
        data = WorkspaceSerializer(workspace, context={'request': request}).data
        data['members_list'] = self._workspace_members_response(workspace)
        return Response(data)



class UserViewSet(viewsets.ModelViewSet):
    """User management - restricted to authenticated users."""
    queryset = User.objects.all()
    serializer_class = UserSerializer
    permission_classes = [IsAuthenticated]

    def get_queryset(self):
        """Return users who share at least one workspace with the current user."""
        workspaces = Workspace.objects.filter(members__user=self.request.user)
        return User.objects.filter(workspace_memberships__workspace__in=workspaces).distinct().order_by('name')


class ProjectViewSet(viewsets.ModelViewSet):
    serializer_class = ProjectSerializer
    permission_classes = [IsAuthenticated]

    def get_queryset(self):
        workspace_id = self.request.query_params.get('workspaceId')
        queryset = Project.objects.filter(
            Q(workspace__members__user=self.request.user) | Q(created_by=self.request.user)
        ).distinct()
        
        if workspace_id:
            queryset = queryset.filter(workspace_id=workspace_id)
            
        return queryset.order_by('-created_at')

    def perform_create(self, serializer):
        workspace_id = self.request.data.get('workspace')
        workspace = None
        if workspace_id:
            try:
                workspace = Workspace.objects.get(id=workspace_id, members__user=self.request.user)
            except Workspace.DoesNotExist:
                pass
        
        if not workspace:
            # Fallback to user's first workspace if none provided
            workspace = Workspace.objects.filter(members__user=self.request.user).first()

        colors = ['#7c3aed', '#16a34a', '#dc2626', '#2563eb', '#d97706', '#0891b2']
        color = self.request.data.get('color', random.choice(colors))
        icon = self.request.data.get('icon', 'layout-dashboard')
        project = serializer.save(workspace=workspace, color=color, icon=icon, created_by=self.request.user)
        ActivityLog.objects.create(
            user=self.request.user, action='created',
            entity_type='project', entity_id=project.id, entity_name=project.name,
            project_id=str(project.id)  # ✅ store project_id for workspace filtering
        )
        logger.info(f"Project '{project.name}' created by {self.request.user.email}")

    def update(self, request, *args, **kwargs):
        kwargs['partial'] = True
        return super().update(request, *args, **kwargs)

    def perform_update(self, serializer):
        project = serializer.save()
        ActivityLog.objects.create(
            user=self.request.user, action='updated',
            entity_type='project', entity_id=project.id, entity_name=project.name,
            project_id=str(project.id)  # ✅
        )

    def perform_destroy(self, instance):
        ActivityLog.objects.create(
            user=self.request.user, action='deleted',
            entity_type='project', entity_id=instance.id, entity_name=instance.name,
            project_id=str(instance.id)  # ✅
        )
        logger.info(f"Project '{instance.name}' deleted by {self.request.user.email}")
        instance.delete()


class TaskViewSet(viewsets.ModelViewSet):
    serializer_class = TaskSerializer
    permission_classes = [IsAuthenticated]

    def get_queryset(self):
        user = self.request.user
        # Get all projects accessible to this user (created by them or member of workspace)
        accessible_projects = Project.objects.filter(
            Q(workspace__members__user=user) | Q(created_by=user)
        ).distinct()

        queryset = Task.objects.filter(
            project__in=accessible_projects
        ).order_by('-created_at')

        project_id = self.request.query_params.get('projectId', None)
        if project_id is not None:
            queryset = queryset.filter(project_id=project_id)

        workspace_id = self.request.query_params.get('workspaceId', None)
        if workspace_id is not None:
            queryset = queryset.filter(project__workspace_id=workspace_id)

        return queryset

    def perform_create(self, serializer):
        task = serializer.save(assignee=self.request.user)
        task.project.recalculate_progress()
        ActivityLog.objects.create(
            user=self.request.user, action='created',
            entity_type='task', entity_id=task.id,
            entity_name=task.title, project_id=task.project_id
        )
        notify_user(
            self.request.user,
            f"You have a new task assigned: {task.title}",
            notification_type='info',
            entity_type='task',
            entity_id=task.id
        )
        logger.info(f"Task '{task.title}' created in project {task.project_id}")

    def update(self, request, *args, **kwargs):
        kwargs['partial'] = True
        return super().update(request, *args, **kwargs)

    def perform_update(self, serializer):
        task = serializer.save()
        task.project.recalculate_progress()
        ActivityLog.objects.create(
            user=self.request.user, action='updated',
            entity_type='task', entity_id=task.id,
            entity_name=task.title, project_id=task.project_id
        )
        if task.status == 'done':
            notify_user(
                self.request.user,
                f"Task completed: {task.title}",
                notification_type='success',
                entity_type='task',
                entity_id=task.id
            )

    def perform_destroy(self, instance):
        project = instance.project
        ActivityLog.objects.create(
            user=self.request.user, action='deleted',
            entity_type='task', entity_id=instance.id,
            entity_name=instance.title, project_id=instance.project_id
        )
        instance.delete()
        project.recalculate_progress()


class DashboardAnalyticsView(views.APIView):
    permission_classes = [IsAuthenticated]

    def _get_user_projects(self, user, workspace_id=None):
        """Get projects accessible to user, optionally filtered by workspace."""
        projects = Project.objects.filter(
            Q(workspace__members__user=user) | Q(created_by=user)
        ).distinct()
        if workspace_id:
            projects = projects.filter(workspace_id=workspace_id)
        return projects

    def get(self, request):
        user = request.user
        workspace_id = request.query_params.get('workspaceId')

        projects = self._get_user_projects(user, workspace_id)
        tasks = Task.objects.filter(project__in=projects)

        total_projects = projects.count()
        completed_tasks = tasks.filter(status='done').count()
        active_tasks = tasks.exclude(status='done').count()
        overdue_tasks = tasks.exclude(status='done').filter(due_date__lt=timezone.now()).count()

        top_projects = projects.order_by('-created_at')[:5]
        projects_data = []
        for p in top_projects:
            p_total = p.tasks.count()
            p_done = p.tasks.filter(status='done').count()
            progress = round((p_done / p_total) * 100) if p_total > 0 else 0
            projects_data.append({
                'id': p.id,
                'name': p.name,
                'color': p.color,
                'progress': progress
            })

        project_ids = [str(p.id) for p in projects]

        # ✅ Filter activities by workspace:
        # Case 1 — activities logged with project_id (tasks, project events)
        # Case 2 — activities with no project_id are workspace-level events;
        #           only include them if the workspace_id matches
        if workspace_id:
            recent_activity = ActivityLog.objects.filter(
                Q(project_id__in=project_ids) |                     # task/project events in this workspace
                Q(project_id__isnull=True, entity_type='workspace',  # workspace events for THIS workspace
                  entity_id=workspace_id)
            ).select_related('user').order_by('-created_at')[:10]
        else:
            # No workspace filter — show all activities for accessible projects
            recent_activity = ActivityLog.objects.filter(
                project_id__in=project_ids
            ).select_related('user').order_by('-created_at')[:10]

        recent_activity_data = [
            {
                'id': log.id,
                'user_name': log.user.name if log.user else 'System',
                'user_avatar': getattr(log.user, 'avatar', None),
                'action': log.action,
                'entity_type': log.entity_type,
                'entity_name': log.entity_name,
                # ✅ FIX 2: Serialize as ISO 8601 string so JS Date() parses correctly
                'created_at': log.created_at.isoformat() if log.created_at else None,
            }
            for log in recent_activity
        ]

        return Response({
            'activeProjects': total_projects,
            'pendingTasks': active_tasks,
            'completedTasks': completed_tasks,
            'overdueTasks': overdue_tasks,
            'topProjects': projects_data,
            'recentActivity': recent_activity_data
        })



class WorkspaceAnalyticsView(views.APIView):
    permission_classes = [IsAuthenticated]

    def get(self, request):
        user = request.user
        workspace_id = request.query_params.get('workspaceId')

        projects = Project.objects.filter(
            Q(workspace__members__user=user) | Q(created_by=user)
        ).distinct()
        if workspace_id:
            projects = projects.filter(workspace_id=workspace_id)

        tasks = Task.objects.filter(project__in=projects)

        total_tasks = tasks.count()
        completed_tasks = tasks.filter(status='done').count()
        overall_progress = round((completed_tasks / total_tasks * 100)) if total_tasks > 0 else 0
        completed_projects = projects.filter(progress=100).count()

        status_dist = tasks.values('status').annotate(count=Count('id'))
        priority_dist = tasks.values('priority').annotate(count=Count('id'))

        return Response({
            'totalTasks': total_tasks,
            'overallProgress': overall_progress,
            'completedProjects': completed_projects,
            'taskStatusDist': list(status_dist),
            'priorityDist': list(priority_dist)
        })


class NotificationViewSet(viewsets.ModelViewSet):
    serializer_class = NotificationSerializer
    permission_classes = [IsAuthenticated]

    def get_queryset(self):
        return Notification.objects.filter(user=self.request.user).order_by('-created_at')[:20]

    def partial_update(self, request, *args, **kwargs):
        instance = self.get_object()
        if request.data.get('is_read'):
            instance.is_read = True
            instance.save()
        return Response(self.get_serializer(instance).data)


class NotificationMarkAllReadView(views.APIView):
    permission_classes = [IsAuthenticated]

    def post(self, request):
        Notification.objects.filter(user=request.user, is_read=False).update(is_read=True)
        return Response({"message": "All notifications marked as read"})


class AIPlanView(views.APIView):
    permission_classes = [IsAuthenticated]

    def post(self, request):
        import re

        goals = request.data.get('goals', '')
        project_name = request.data.get('projectName', '')

        if not goals:
            return Response({'error': 'Goals are required'}, status=status.HTTP_400_BAD_REQUEST)

        api_key = os.getenv('GEMINI_API_KEY')
        if not api_key:
            return Response(
                {'error': 'Gemini API key not configured in backend'},
                status=status.HTTP_500_INTERNAL_SERVER_ERROR
            )

        url = f"https://generativelanguage.googleapis.com/v1beta/models/gemini-1.5-flash:generateContent?key={api_key}"

        prompt = f"""
        Act as a professional Project Planner. Generate a detailed execution plan for the following project goals.
        Project Name: {project_name if project_name else 'Unnamed Project'}
        Project Goals: {goals}
        
        The output MUST be ONLY a valid JSON array (`[ ]`).
        CRITICAL RULES for the JSON:
        1. Use ONLY standard double quotes (`"`) for keys and values. Do NOT use single quotes or smart quotes.
        2. Do NOT put any quotes inside the descriptions.
        3. Do NOT use any Markdown (skip ```json). Start directly with `[` and end with `]`.
        4. If the goals are in Arabic, provide the text in Arabic.
        5. Limit output to exactly 5 very short, concise, logically ordered tasks.
        
        Output format MUST be EXACTLY an array of objects:
        [
          {{
            "title": "Task Name",
            "description": "Short description without any quotes",
            "priority": "medium",
            "estimatedHours": 4,
            "tags": ["tag1"]
          }}
        ]
        """

        try:
            payload = {
                "contents": [{"parts": [{"text": prompt}]}],
                "generationConfig": {
                    "temperature": 0.2,
                    "topK": 40,
                    "topP": 0.95,
                    "maxOutputTokens": 8192,
                    "responseMimeType": "application/json",
                }
            }

            response = requests.post(url, json=payload, timeout=30)
            response.raise_for_status()

            result = response.json()
            content_text = result['candidates'][0]['content']['parts'][0]['text']

            logger.debug(f"AI Raw Output: {content_text[:500]}")

            # Extract the first JSON array from the response
            match = re.search(r'\[\s*\{.*\}\s*\]', content_text, re.DOTALL)
            if match:
                clean_json = match.group(0)
            else:
                start_idx = content_text.find('[')
                end_idx = content_text.rfind(']')
                if start_idx != -1 and end_idx != -1 and end_idx > start_idx:
                    clean_json = content_text[start_idx:end_idx + 1]
                else:
                    clean_json = content_text

            # Replace smart quotes that AI sometimes sends
            clean_json = clean_json.replace('\u201c', '"').replace('\u201d', '"')

            try:
                tasks_array = json.loads(clean_json)
                if not isinstance(tasks_array, list):
                    tasks_array = [tasks_array] if isinstance(tasks_array, dict) else []

                plan_data = {
                    "title": project_name if project_name else "AI Architect Plan",
                    "summary": "This plan was generated securely using Array extraction.",
                    "tasks": tasks_array,
                    "totalEstimatedHours": sum(
                        float(t.get('estimatedHours', 0))
                        for t in tasks_array if isinstance(t, dict)
                    )
                }
            except json.JSONDecodeError as decode_err:
                logger.warning(f"JSON Decode Error: {decode_err}")
                if "Unterminated string" in str(decode_err):
                    clean_json += '"}]'
                    try:
                        tasks_array = json.loads(clean_json)
                        plan_data = {
                            "title": project_name if project_name else "AI Architect Plan",
                            "summary": "Generated with emergency fallback patch.",
                            "tasks": tasks_array,
                            "totalEstimatedHours": sum(
                                float(t.get('estimatedHours', 0)) for t in tasks_array
                            )
                        }
                    except json.JSONDecodeError as fallback_err:
                        logger.error(f"Fallback JSON decode also failed: {fallback_err}")
                        raise Exception("Failed to decode JSON array even after fallback patch.")
                else:
                    raise decode_err

            return Response(plan_data)

        except requests.exceptions.Timeout:
            logger.error("AI API request timed out")
            return Response(
                {'error': 'AI request timed out. Please try again.'},
                status=status.HTTP_504_GATEWAY_TIMEOUT
            )
        except requests.exceptions.RequestException as e:
            logger.error(f"AI API request failed: {e}")
            return Response(
                {'error': f'AI service unavailable: {str(e)}'},
                status=status.HTTP_502_BAD_GATEWAY
            )
        except Exception as e:
            logger.error(f"AI generation failed: {e}", exc_info=True)
            return Response(
                {'error': f'AI generation failed: {str(e)}'},
                status=status.HTTP_500_INTERNAL_SERVER_ERROR
            )


class AISavePlanView(views.APIView):
    permission_classes = [IsAuthenticated]

    def post(self, request):
        data = request.data
        tasks = data.get('tasks', [])
        project_name = data.get('projectName', 'AI Generated Project')

        user = request.user

        colors = ['#7c3aed', '#16a34a', '#dc2626', '#2563eb', '#d97706', '#0891b2']
        color = random.choice(colors)

        project = Project.objects.create(
            name=project_name,
            description="Created via AI Planner",
            color=color,
            created_by=user
        )

        current_date = timezone.now().date()

        for t in tasks:
            estimated = float(t.get('estimatedHours', 8))
            days_needed = max(1, int(estimated / 8))
            end_date = current_date + timedelta(days=days_needed)

            Task.objects.create(
                project=project,
                title=t.get('title', 'Untitled Task'),
                description=t.get('description', ''),
                priority=t.get('priority', 'medium').lower(),
                estimated_hours=estimated,
                tags=t.get('tags', []),
                assignee=user,
                start_date=current_date,
                due_date=end_date
            )
            # Waterfall: each task starts after the previous one
            current_date = end_date

        ActivityLog.objects.create(
            user=user,
            action='generated',
            entity_type='project',
            entity_id=project.id,
            entity_name=project.name
        )

        notify_user(
            user,
            f"AI generated project '{project.name}' is ready",
            notification_type='success',
            entity_type='project',
            entity_id=project.id
        )

        project.recalculate_progress()

        logger.info(f"AI Plan saved as project '{project.name}' with {len(tasks)} tasks")

        return Response({
            'projectId': project.id,
            'message': 'Project generated successfully'
        }, status=status.HTTP_201_CREATED)


# ============== Team Management Views (Project-based) ==============

class TeamMembersView(views.APIView):
    """Get all unique team members from all projects owned by the user"""
    permission_classes = [IsAuthenticated]
    
    def get(self, request):
        # Get all projects created by the user
        owned_projects = Project.objects.filter(created_by=request.user)
        
        # Get all members in those projects
        members = ProjectMember.objects.filter(project__in=owned_projects).select_related('user')
        
        # Create a unique list of users with their roles
        unique_members = {}
        for m in members:
            if m.user.id not in unique_members:
                unique_members[m.user.id] = {
                    'id': m.user.id,
                    'name': m.user.name,
                    'email': m.user.email,
                    'avatar': m.user.avatar,
                    'role': m.role,
                    'status': 'active'
                }
        
        return Response(list(unique_members.values()))


class PendingInvitesView(views.APIView):
    """Get pending invitations for projects the user owns or manages"""
    permission_classes = [IsAuthenticated]

    def get(self, request):
        invites = TeamInvite.objects.filter(
            status='pending',
            project__created_by=request.user
        ).order_by('-created_at')
        serializer = TeamInviteSerializer(invites, many=True)
        return Response(serializer.data)


class SendInviteView(views.APIView):
    """Send a team invitation email for a specific project"""
    permission_classes = [IsAuthenticated]

    def post(self, request):
        serializer = SendInviteSerializer(data=request.data)
        if not serializer.is_valid():
            return Response(serializer.errors, status=status.HTTP_400_BAD_REQUEST)

        email = serializer.validated_data['email']
        role = serializer.validated_data['role']
        message = serializer.validated_data.get('message', '')
        project_id = serializer.validated_data.get('project_id')

        if not project_id:
            return Response({'error': 'project_id is required'}, status=400)

        try:
            project = Project.objects.get(id=project_id)
        except Project.DoesNotExist:
            return Response({'error': 'Project not found'}, status=404)

        # Only project creator or admins can invite
        if project.created_by != request.user:
            is_admin = project.members.filter(user=request.user, role='admin').exists()
            if not is_admin:
                return Response({'error': 'You are not authorized to invite members to this project'}, status=403)

        # Check if user already exists
        if User.objects.filter(email=email).exists():
            user = User.objects.get(email=email)
            if ProjectMember.objects.filter(project=project, user=user).exists():
                return Response({'error': 'User is already a member of this project'}, status=400)

        # Create invite record
        invite = TeamInvite.objects.create(
            email=email,
            role=role,
            message=message,
            invited_by=request.user,
            project=project
        )

        # Send email
        frontend_url = getattr(settings, 'FRONTEND_URL', 'http://localhost:5173')
        invite_link = f"{frontend_url}/accept-invite/{invite.id}"

        try:
            send_mail(
                subject=f'Invitation to join project "{project.name}" on Project Planner',
                message=f"""
                You have been invited to join the project "{project.name}" as {role}.
                
                Invitation from: {request.user.name} ({request.user.email})
                
                Message: {message if message else 'No additional message'}
                
                Click here to accept: {invite_link}
                
                If you didn't expect this invitation, please ignore this email.
                """,
                from_email=settings.DEFAULT_FROM_EMAIL,
                recipient_list=[email],
                fail_silently=False,
            )
        except Exception as e:
            logger.error(f"Failed to send email: {e}")
            return Response({
                'success': True,
                'warning': 'Invite saved but email could not be sent',
                'invite_id': invite.id
            })

        notify_user(
            request.user,
            f"Invitation sent to {email} for project '{project.name}'",
            notification_type='success'
        )

        return Response({
            'success': True,
            'message': 'Invitation sent successfully',
            'invite_id': invite.id
        })


class CancelInviteView(views.APIView):
    """Cancel a pending invitation"""
    permission_classes = [IsAuthenticated]

    def delete(self, request, invite_id):
        try:
            invite = TeamInvite.objects.get(id=invite_id, status='pending')
        except TeamInvite.DoesNotExist:
            return Response({'error': 'Invite not found'}, status=404)

        # Check permission: only inviter or project creator can cancel
        if invite.invited_by != request.user and invite.project.created_by != request.user:
            return Response({'error': 'Permission denied'}, status=403)

        invite.delete()
        return Response({'success': True})


class ResendInviteView(views.APIView):
    """Resend a pending invitation"""
    permission_classes = [IsAuthenticated]

    def post(self, request, invite_id):
        try:
            invite = TeamInvite.objects.get(id=invite_id, status='pending')
        except TeamInvite.DoesNotExist:
            return Response({'error': 'Invite not found'}, status=404)

        if invite.invited_by != request.user and invite.project.created_by != request.user:
            return Response({'error': 'Permission denied'}, status=403)

        frontend_url = getattr(settings, 'FRONTEND_URL', 'http://localhost:5173')
        invite_link = f"{frontend_url}/accept-invite/{invite.id}"

        try:
            send_mail(
                subject=f'Reminder: Invitation to join project "{invite.project.name}"',
                message=f"""
                You are invited to join the project "{invite.project.name}" as {invite.role}.
                
                Click here to accept: {invite_link}
                """,
                from_email=settings.DEFAULT_FROM_EMAIL,
                recipient_list=[invite.email],
                fail_silently=False,
            )
            return Response({'success': True})
        except Exception as e:
            logger.error(f"Failed to resend email: {e}")
            return Response({'error': 'Failed to resend email'}, status=500)


class RemoveTeamMemberView(views.APIView):
    """Remove a member from a workspace"""
    permission_classes = [IsAuthenticated]

    def delete(self, request, member_id):
        workspace_id = request.query_params.get('workspaceId')
        if not workspace_id:
            return Response({'error': 'workspaceId is required'}, status=400)
        try:
            workspace = Workspace.objects.get(id=workspace_id, members__user=request.user)
        except Workspace.DoesNotExist:
            return Response({'error': 'Workspace not found or access denied'}, status=404)
        # Only owner/admin can remove
        my_role = WorkspaceMember.objects.filter(workspace=workspace, user=request.user).values_list('role', flat=True).first()
        if my_role not in ['owner', 'admin']:
            return Response({'error': 'Only owners and admins can remove members'}, status=403)
        try:
            member = WorkspaceMember.objects.get(workspace=workspace, user_id=member_id)
            if member.role == 'owner':
                return Response({'error': 'Cannot remove the workspace owner'}, status=400)
            member.delete()
            return Response({'success': True})
        except WorkspaceMember.DoesNotExist:
            return Response({'error': 'Member not found'}, status=404)


class UpdateMemberRoleView(views.APIView):
    """Update a workspace member's role"""
    permission_classes = [IsAuthenticated]

    def patch(self, request, member_id):
        workspace_id = request.query_params.get('workspaceId')
        new_role = request.data.get('role')
        if not workspace_id:
            return Response({'error': 'workspaceId is required'}, status=400)
        if new_role not in ['admin', 'member']:
            return Response({'error': 'Role must be admin or member'}, status=400)
        try:
            workspace = Workspace.objects.get(id=workspace_id, members__user=request.user)
        except Workspace.DoesNotExist:
            return Response({'error': 'Workspace not found or access denied'}, status=404)
        my_role = WorkspaceMember.objects.filter(workspace=workspace, user=request.user).values_list('role', flat=True).first()
        if my_role != 'owner':
            return Response({'error': 'Only the owner can change roles'}, status=403)
        try:
            member = WorkspaceMember.objects.get(workspace=workspace, user_id=member_id)
            if member.role == 'owner':
                return Response({'error': 'Cannot change the owner role'}, status=400)
            member.role = new_role
            member.save()
            return Response({'success': True, 'role': member.role})
        except WorkspaceMember.DoesNotExist:
            return Response({'error': 'Member not found'}, status=404)



# ============== Profile & Settings Views ==============

class CurrentUserView(views.APIView):
    """Get current user data"""
    permission_classes = [IsAuthenticated]

    def get(self, request):
        serializer = UserSerializer(request.user)
        return Response(serializer.data)


class UpdateProfileView(views.APIView):
    """Update user profile (name, email, bio)"""
    permission_classes = [IsAuthenticated]

    def put(self, request):
        user = request.user
        data = request.data
        
        if 'name' in data:
            user.name = data['name']
        if 'email' in data:
            user.email = data['email']
        if 'bio' in data:
            user.bio = data['bio']
        
        user.save()
        
        serializer = UserSerializer(user)
        return Response(serializer.data)


class ChangePasswordView(views.APIView):
    """Change user password"""
    permission_classes = [IsAuthenticated]

    def post(self, request):
        user = request.user
        current_password = request.data.get('current_password')
        new_password = request.data.get('new_password')
        
        if not user.check_password(current_password):
            return Response(
                {'error': 'Current password is incorrect'},
                status=status.HTTP_400_BAD_REQUEST
            )
        
        if len(new_password) < 6:
            return Response(
                {'error': 'Password must be at least 6 characters'},
                status=status.HTTP_400_BAD_REQUEST
            )
        
        user.set_password(new_password)
        user.save()
        
        return Response({'success': True, 'message': 'Password updated successfully'})


class UpdateAvatarView(views.APIView):
    """Update user avatar"""
    permission_classes = [IsAuthenticated]

    def post(self, request):
        user = request.user
        avatar_file = request.FILES.get('avatar')
        
        if not avatar_file:
            return Response({'error': 'No file provided'}, status=400)
        
        allowed_types = ['image/jpeg', 'image/png', 'image/jpg', 'image/gif', 'image/webp']
        if avatar_file.content_type not in allowed_types:
            return Response({'error': 'Invalid file type'}, status=400)
        
        if avatar_file.size > 5 * 1024 * 1024:
            return Response({'error': 'File too large. Max size is 5MB'}, status=400)
        
        import base64
        avatar_data = base64.b64encode(avatar_file.read()).decode('utf-8')
        user.avatar = f"data:{avatar_file.content_type};base64,{avatar_data}"
        user.save()
        
        return Response({'success': True, 'avatar': user.avatar})


# ============== Project Member Views ==============

class ProjectMembersView(views.APIView):
    """Get members of a specific project"""
    permission_classes = [IsAuthenticated]

    def get(self, request, project_id):
        try:
            project = Project.objects.get(id=project_id)
        except Project.DoesNotExist:
            return Response({'error': 'Project not found'}, status=404)
        
        is_creator = project.created_by == request.user
        is_member = project.members.filter(user=request.user).exists()
        
        if not (is_creator or is_member):
            return Response({'error': 'You are not a member of this project'}, status=403)
        
        members = project.members.select_related('user').all()
        data = [{
            'id': m.user.id,
            'name': m.user.name,
            'email': m.user.email,
            'role': m.role,
            'status': m.status,
            'avatar': m.user.avatar,
            'joined_at': m.joined_at,
            'taskCount': m.user.assigned_tasks.filter(project=project).count(),
            'completedTasks': m.user.assigned_tasks.filter(project=project, status='done').count()
        } for m in members]
        
        if project.created_by and not any(m['id'] == project.created_by.id for m in data):
            data.insert(0, {
                'id': project.created_by.id,
                'name': project.created_by.name,
                'email': project.created_by.email,
                'role': 'owner',
                'status': 'active',
                'avatar': project.created_by.avatar,
                'joined_at': project.created_at,
                'taskCount': project.created_by.assigned_tasks.filter(project=project).count(),
                'completedTasks': project.created_by.assigned_tasks.filter(project=project, status='done').count()
            })
        
        return Response(data)


class AddProjectMemberView(views.APIView):
    """Add a user to project (usually after accepting invite)"""
    permission_classes = [IsAuthenticated]

    def post(self, request, project_id):
        try:
            project = Project.objects.get(id=project_id)
        except Project.DoesNotExist:
            return Response({'error': 'Project not found'}, status=404)
        
        if project.created_by != request.user:
            is_admin = project.members.filter(user=request.user, role='admin').exists()
            if not is_admin:
                return Response({'error': 'Permission denied'}, status=403)
        
        user_id = request.data.get('user_id')
        role = request.data.get('role', 'member')
        
        try:
            user = User.objects.get(id=user_id)
        except User.DoesNotExist:
            return Response({'error': 'User not found'}, status=404)
        
        member, created = ProjectMember.objects.get_or_create(
            project=project, user=user,
            defaults={'role': role}
        )
        if not created:
            return Response({'message': 'User already in project'}, status=200)
        
        notify_user(
            user,
            f"You have been added to project '{project.name}' as {role}",
            notification_type='success',
            entity_type='project',
            entity_id=project.id
        )
        
        return Response({'success': True, 'member': {'id': user.id, 'name': user.name, 'role': role}})


class RemoveProjectMemberView(views.APIView):
    """Remove a member from project"""
    permission_classes = [IsAuthenticated]

    def delete(self, request, project_id, user_id):
        try:
            project = Project.objects.get(id=project_id)
        except Project.DoesNotExist:
            return Response({'error': 'Project not found'}, status=404)
        
        if project.created_by != request.user:
            is_admin = project.members.filter(user=request.user, role='admin').exists()
            if not is_admin:
                return Response({'error': 'Permission denied'}, status=403)
        
        try:
            member = ProjectMember.objects.get(project=project, user_id=user_id)
            member.delete()
            return Response({'success': True})
        except ProjectMember.DoesNotExist:
            return Response({'error': 'Member not found'}, status=404)


class UpdateProjectMemberRoleView(views.APIView):
    """Update a member's role in project"""
    permission_classes = [IsAuthenticated]

    def patch(self, request, project_id, user_id):
        serializer = UpdateMemberRoleSerializer(data=request.data)
        if not serializer.is_valid():
            return Response(serializer.errors, status=400)
        
        try:
            project = Project.objects.get(id=project_id)
        except Project.DoesNotExist:
            return Response({'error': 'Project not found'}, status=404)
        
        if project.created_by != request.user:
            return Response({'error': 'Only project creator can change roles'}, status=403)
        
        try:
            member = ProjectMember.objects.get(project=project, user_id=user_id)
            member.role = serializer.validated_data['role']
            member.save()
            return Response({'success': True, 'role': member.role})
        except ProjectMember.DoesNotExist:
            return Response({'error': 'Member not found'}, status=404)


class AcceptInviteView(views.APIView):
    """
    Invite acceptance view with two methods:
    - GET  → Returns invite preview/details (does NOT accept the invite)
    - POST → Actually accepts the invite and adds the user to the project
    """
    permission_classes = [AllowAny]

    def get(self, request, invite_id):
        """Preview invite details — safe to call, does NOT accept."""
        try:
            invite = TeamInvite.objects.get(id=invite_id, status='pending')
        except TeamInvite.DoesNotExist:
            return Response({'error': 'Invalid or expired invite'}, status=404)

        project = invite.project
        workspace = invite.workspace or (project.workspace if project else None)

        return Response({
            'invite_id': str(invite.id),
            'email': invite.email,
            'role': invite.role,
            'message': invite.message,
            'project_name': project.name if project else None,
            'project_id': str(project.id) if project else None,
            'workspace_name': workspace.name if workspace else None,
            'invited_by_name': invite.invited_by.name if invite.invited_by else 'Someone',
            'invited_by_email': invite.invited_by.email if invite.invited_by else None,
        })

    def post(self, request, invite_id):
        """Actually accept the invite — called only when user clicks 'Accept'."""
        try:
            invite = TeamInvite.objects.get(id=invite_id, status='pending')
        except TeamInvite.DoesNotExist:
            return Response({'error': 'Invalid or expired invite'}, status=404)

        project = invite.project
        workspace = invite.workspace or (project.workspace if project else None)

        # ─────────────────────────────────────────────────
        # CASE 1: User is already logged in (JWT present)
        # ─────────────────────────────────────────────────
        if request.user and request.user.is_authenticated:
            user = request.user

            if project:
                ProjectMember.objects.get_or_create(
                    project=project,
                    user=user,
                    defaults={'role': invite.role}
                )

            if workspace:
                WorkspaceMember.objects.get_or_create(
                    workspace=workspace,
                    user=user,
                    defaults={'role': invite.role}
                )
                logger.info(f"User {user.email} accepted invite and joined workspace {workspace.name}")

            invite.status = 'accepted'
            invite.save()

            if invite.invited_by:
                notify_user(
                    invite.invited_by,
                    f"{user.name} accepted the invitation to join {project.name if project else 'the workspace'}",
                    notification_type='success',
                    entity_type='project',
                    entity_id=project.id if project else None
                )

            return Response({
                'success': True,
                'project_name': project.name if project else None,
                'workspace_name': workspace.name if workspace else None,
                'redirect': f'/projects/{project.id}' if project else '/dashboard'
            })

        # ─────────────────────────────────────────────────
        # CASE 2: Not logged in — create/get account from invite email
        # ─────────────────────────────────────────────────
        user, user_created = User.objects.get_or_create(
            email=invite.email,
            defaults={'username': invite.email, 'name': invite.email.split('@')[0]}
        )

        if user_created:
            personal_ws = Workspace.objects.create(
                name=f"{user.name}'s Workspace",
                description="Personal workspace created automatically.",
                created_by=user
            )
            WorkspaceMember.objects.create(workspace=personal_ws, user=user, role='owner')

        if project:
            ProjectMember.objects.get_or_create(
                project=project, user=user, defaults={'role': invite.role}
            )

        if workspace:
            WorkspaceMember.objects.get_or_create(
                workspace=workspace, user=user, defaults={'role': invite.role}
            )
            logger.info(f"User {user.email} accepted invite and joined workspace {workspace.name}")

        invite.status = 'accepted'
        invite.save()

        if invite.invited_by:
            notify_user(
                invite.invited_by,
                f"{user.name} accepted the invitation to join {project.name if project else 'the workspace'}",
                notification_type='success',
                entity_type='project',
                entity_id=project.id if project else None
            )

        from rest_framework_simplejwt.tokens import RefreshToken
        refresh = RefreshToken.for_user(user)

        return Response({
            'success': True,
            'project_name': project.name if project else None,
            'workspace_name': workspace.name if workspace else None,
            'access': str(refresh.access_token),
            'refresh': str(refresh),
            'user': {'id': user.id, 'name': user.name, 'email': user.email},
            'redirect': f'/projects/{project.id}' if project else '/dashboard'
        })




# ============================================================
# ✅ Forgot / Reset Password Views
# ============================================================
from django.contrib.auth.tokens import PasswordResetTokenGenerator
from django.utils.http import urlsafe_base64_encode, urlsafe_base64_decode
from django.utils.encoding import force_bytes, force_str


class ForgotPasswordView(views.APIView):
    """
    POST /api/auth/forgot-password/
    Sends a password reset link to the given email.
    Always returns 200 to avoid user enumeration.
    """
    permission_classes = [AllowAny]
    throttle_classes = [AnonRateThrottle]

    def post(self, request):
        email = request.data.get('email', '').strip().lower()
        if not email:
            return Response({'error': 'Email is required'}, status=400)

        frontend_url = getattr(settings, 'FRONTEND_URL', 'http://localhost:5173')

        try:
            user = User.objects.get(email__iexact=email)
            token_gen = PasswordResetTokenGenerator()
            token = token_gen.make_token(user)
            uid = urlsafe_base64_encode(force_bytes(user.pk))
            reset_link = f"{frontend_url}/reset-password/{uid}/{token}"

            send_mail(
                subject='Reset Your Project Planner Password',
                message=f"""Hello {user.name},

You requested a password reset for your Project Planner account.

Click the link below to set a new password (valid for 1 hour):
{reset_link}

If you did not request this, please ignore this email — your password will not change.

Project Planner Team""",
                from_email=settings.DEFAULT_FROM_EMAIL,
                recipient_list=[user.email],
                fail_silently=True,
            )
            logger.info(f"Password reset email sent to {email}")
        except User.DoesNotExist:
            logger.info(f"Password reset requested for unknown email: {email}")

        # Always return 200 — never reveal if email exists
        return Response({
            'message': 'If this email is registered, you will receive a reset link shortly.'
        })


class ResetPasswordView(views.APIView):
    """
    POST /api/auth/reset-password/
    Validates uid + token, sets the new password, invalidates all sessions.
    """
    permission_classes = [AllowAny]

    def post(self, request):
        uid = request.data.get('uid', '')
        token = request.data.get('token', '')
        new_password = request.data.get('new_password', '')

        if not all([uid, token, new_password]):
            return Response({'error': 'uid, token, and new_password are required'}, status=400)

        if len(new_password) < 6:
            return Response({'error': 'Password must be at least 6 characters'}, status=400)

        try:
            user_pk = force_str(urlsafe_base64_decode(uid))
            user = User.objects.get(pk=user_pk)
        except (User.DoesNotExist, ValueError, TypeError, OverflowError):
            return Response({'error': 'Invalid reset link'}, status=400)

        token_gen = PasswordResetTokenGenerator()
        if not token_gen.check_token(user, token):
            return Response({'error': 'Reset link is invalid or has already been used'}, status=400)

        # ✅ Set new password
        user.set_password(new_password)
        user.save()

        # ✅ Blacklist all existing JWT tokens (logout from all devices)
        try:
            from rest_framework_simplejwt.token_blacklist.models import OutstandingToken, BlacklistedToken
            for outstanding in OutstandingToken.objects.filter(user=user):
                BlacklistedToken.objects.get_or_create(token=outstanding)
        except Exception:
            pass

        logger.info(f"Password reset successful for {user.email}")
        return Response({'message': 'Password reset successful. You can now log in.'})