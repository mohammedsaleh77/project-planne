from django.urls import path, include
from rest_framework.routers import DefaultRouter
from .views import (
    UserViewSet, ProjectViewSet, TaskViewSet, 
    DashboardAnalyticsView, WorkspaceAnalyticsView, 
    AIPlanView, AISavePlanView, NotificationViewSet, NotificationMarkAllReadView,
    # Team Management Views
    TeamMembersView, PendingInvitesView, SendInviteView,
    CancelInviteView, ResendInviteView, RemoveTeamMemberView, UpdateMemberRoleView
)

router = DefaultRouter(trailing_slash=False)
router.register(r'projects', ProjectViewSet, basename='project')
router.register(r'tasks', TaskViewSet, basename='task')
router.register(r'users', UserViewSet)
router.register(r'notifications', NotificationViewSet, basename='notification')

urlpatterns = [
    # ============== Team Management URLs ==============
    path('team/members', TeamMembersView.as_view(), name='team-members'),
    path('team/invites', PendingInvitesView.as_view(), name='team-invites'),
    path('team/invite', SendInviteView.as_view(), name='send-invite'),
    path('team/invite/<str:invite_id>', CancelInviteView.as_view(), name='cancel-invite'),
    path('team/invite/<str:invite_id>/resend', ResendInviteView.as_view(), name='resend-invite'),
    path('team/members/<str:member_id>', RemoveTeamMemberView.as_view(), name='remove-member'),
    path('team/members/<str:member_id>/role', UpdateMemberRoleView.as_view(), name='update-role'),
    
    # ============== Existing URLs ==============
    path('', include(router.urls)),
    path('analytics/dashboard', DashboardAnalyticsView.as_view()),
    path('analytics/workspace', WorkspaceAnalyticsView.as_view()),
    path('ai/plan', AIPlanView.as_view()),
    path('ai/save-plan', AISavePlanView.as_view()),
    path('notifications/mark-read', NotificationMarkAllReadView.as_view()),
]