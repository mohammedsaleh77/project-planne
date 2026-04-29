from django.db import migrations
import uuid


def create_workspaces_for_existing_users(apps, schema_editor):
    """
    For every existing user who has no workspace:
    1. Create a personal workspace
    2. Add them as 'owner' in WorkspaceMember
    3. Link all their created projects to that workspace
    """
    User = apps.get_model('api', 'User')
    Workspace = apps.get_model('api', 'Workspace')
    WorkspaceMember = apps.get_model('api', 'WorkspaceMember')
    Project = apps.get_model('api', 'Project')

    for user in User.objects.all():
        # Skip if user already has a workspace
        if Workspace.objects.filter(created_by=user).exists():
            continue

        # Create personal workspace
        workspace = Workspace.objects.create(
            id=str(uuid.uuid4()),
            name=f"{user.name}'s Workspace",
            description="Personal workspace created automatically.",
            created_by=user,
        )

        # Add user as owner
        WorkspaceMember.objects.create(
            id=str(uuid.uuid4()),
            workspace=workspace,
            user=user,
            role='owner',
        )

        # Link all projects created by this user to this workspace
        Project.objects.filter(created_by=user, workspace__isnull=True).update(
            workspace=workspace
        )


def reverse_migration(apps, schema_editor):
    """
    Reverse: Remove auto-created workspaces
    (only those with the auto-generated description)
    """
    Workspace = apps.get_model('api', 'Workspace')
    Workspace.objects.filter(
        description="Personal workspace created automatically."
    ).delete()


class Migration(migrations.Migration):

    dependencies = [
        ('api', '0009_workspace_project_workspace_teaminvite_workspace_and_more'),
    ]

    operations = [
        migrations.RunPython(
            create_workspaces_for_existing_users,
            reverse_migration
        ),
    ]
