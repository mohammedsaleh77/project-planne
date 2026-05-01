from django.urls import path, include
from rest_framework.routers import DefaultRouter
from .views import (
    UserViewSet, ProjectViewSet, TaskViewSet, WorkspaceViewSet,
    DashboardAnalyticsView, WorkspaceAnalyticsView, 
    AIPlanView, AISavePlanView, NotificationViewSet, NotificationMarkAllReadView,
    TeamMembersView, PendingInvitesView, SendInviteView,
    CancelInviteView, ResendInviteView, RemoveTeamMemberView, UpdateMemberRoleView,
    CurrentUserView, UpdateProfileView, ChangePasswordView, UpdateAvatarView,
    # Project Member Views
    ProjectMembersView, AddProjectMemberView, RemoveProjectMemberView, UpdateProjectMemberRoleView,
    AcceptInviteView,
    # Password Reset
    ForgotPasswordView, ResetPasswordView,
)

router = DefaultRouter(trailing_slash=False)
router.register(r'projects', ProjectViewSet, basename='project')
router.register(r'tasks', TaskViewSet, basename='task')
router.register(r'users', UserViewSet)
router.register(r'workspaces', WorkspaceViewSet, basename='workspace')
router.register(r'notifications', NotificationViewSet, basename='notification')

urlpatterns = [
    # Team Management URLs (general - will be deprecated)
    path('team/members', TeamMembersView.as_view(), name='team-members'),
    path('team/invites', PendingInvitesView.as_view(), name='team-invites'),
    path('team/invite', SendInviteView.as_view(), name='send-invite'),
    path('team/invite/<str:invite_id>', CancelInviteView.as_view(), name='cancel-invite'),
    path('team/invite/<str:invite_id>/resend', ResendInviteView.as_view(), name='resend-invite'),
    path('team/members/<str:member_id>', RemoveTeamMemberView.as_view(), name='remove-member'),
    path('team/members/<str:member_id>/role', UpdateMemberRoleView.as_view(), name='update-role'),
    
    # Project Member URLs (NEW)
    path('projects/<str:project_id>/members', ProjectMembersView.as_view(), name='project-members'),
    path('projects/<str:project_id>/members/add', AddProjectMemberView.as_view(), name='add-project-member'),
    path('projects/<str:project_id>/members/<str:user_id>', RemoveProjectMemberView.as_view(), name='remove-project-member'),
    path('projects/<str:project_id>/members/<str:user_id>/role', UpdateProjectMemberRoleView.as_view(), name='update-project-member-role'),
    
    # Accept Invite (public)
    path('invite/accept/<str:invite_id>', AcceptInviteView.as_view(), name='accept-invite'),
    
    # Profile & Settings URLs
    path('users/me', CurrentUserView.as_view(), name='current-user'),
    path('users/profile', UpdateProfileView.as_view(), name='update-profile'),
    path('users/change-password', ChangePasswordView.as_view(), name='change-password'),
    path('users/avatar', UpdateAvatarView.as_view(), name='update-avatar'),
    
    # Existing URLs
    path('', include(router.urls)),
    path('analytics/dashboard', DashboardAnalyticsView.as_view()),
    path('analytics/workspace', WorkspaceAnalyticsView.as_view()),
    path('ai/plan', AIPlanView.as_view()),
    path('ai/save-plan', AISavePlanView.as_view()),
    path('notifications/mark-read', NotificationMarkAllReadView.as_view()),

    # ✅ Password Reset (public - no auth required)
    path('auth/forgot-password', ForgotPasswordView.as_view(), name='forgot-password'),
    path('auth/reset-password', ResetPasswordView.as_view(), name='reset-password'),
]