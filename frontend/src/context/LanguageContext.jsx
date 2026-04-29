import { createContext, useContext, useState, useEffect } from 'react';

// ملف الترجمة
const translations = {
    en: {
        // en:
        settings: 'Settings',
        manageAccount: 'Manage your account settings',
        profile: 'Profile',
        security: 'Security',
        preferences: 'Preferences',
        fullName: 'Full Name',
        bio: 'Bio',
        tellUsAboutYourself: 'Tell us about yourself...',
        saveChanges: 'Save Changes',
        saving: 'Saving...',
        profileUpdated: 'Profile updated successfully!',
        currentPassword: 'Current Password',
        newPassword: 'New Password',
        updatePassword: 'Update Password',
        updating: 'Updating...',
        passwordUpdated: 'Password updated successfully!',
        passwordsDoNotMatch: 'Passwords do not match',
        passwordTooShort: 'Password must be at least 6 characters',
        emailNotifications: 'Email Notifications',
        emailNotificationsDesc: 'Receive updates via email',
        pushNotifications: 'Push Notifications',
        pushNotificationsDesc: 'Get real-time notifications',
        taskReminders: 'Task Reminders',
        taskRemindersDesc: 'Get reminded about upcoming tasks',
        teamUpdates: 'Team Updates',
        teamUpdatesDesc: 'Stay updated with team activities',
        darkMode: 'Dark Mode',
        darkModeDesc: 'Switch between light and dark theme',
        language: 'Language',
        languageDesc: 'Choose your preferred language',
        avatarUpdated: 'Avatar updated successfully!',
        uploading: 'Uploading...',
        // General
        appName: 'Project Planner',
        dashboard: 'Dashboard',
        projects: 'Projects',
        ganttChart: 'Gantt Chart',
        analytics: 'Analytics',
        aiPlanner: 'AI Planner',
        team: 'Team',
        signOut: 'Sign Out',
        online: 'Online',
        teamDescription: 'Manage your team members and invite new collaborators',
        inviteMember: 'Invite Member',
        totalMembers: 'Total Members',
        activeMembers: 'Active Members',
        admins: 'Admins',
        pendingInvites: 'Pending Invites',
        searchMembers: 'Search members...',
        noMembersFound: 'No team members found',
        inviteFirstMember: 'Invite your first team member',
        inviteTeamMember: 'Invite Team Member',
        emailAddress: 'Email Address',
        personalMessage: 'Personal Message',
        optional: 'Optional',
        inviteMessagePlaceholder: 'Hi! I\'d like to invite you to join our team...',
        sendInvite: 'Send Invite',
        sending: 'Sending...',
        inviteSent: 'Invite Sent!',
        inviteSentTo: 'Invitation sent to',
        inviteError: 'Failed to send invitation',
        emailRequired: 'Email is required',
        invalidEmail: 'Please enter a valid email',
        confirmRemove: 'Remove this member?',
        remove: 'Remove',
        makeManager: 'Make Manager',
        makeMember: 'Make Member',
        joined: 'Joined',
        tasks: 'Tasks',
        completed: 'Completed',
        projects: 'Projects',

        // Dashboard
        welcomeBack: 'Welcome back',
        yourProjectsSummary: 'Here\'s a summary of your projects performance',
        projects_count: 'Projects',
        pendingTasks: 'Pending Tasks',
        completedTasks: 'Completed Tasks',
        needsAttention: 'Needs Attention',
        recentActivity: 'Recent Activity',
        noRecentActivity: 'No recent activities to display',
        smartPlanning: 'Smart Planning',
        smartPlanningDesc: 'Use AI to plan your next project in seconds',
        startPlanning: 'Start Planning Now',

        // Analytics
        workspaceInsights: 'Workspace Insights',
        realTimeMetrics: 'Real-time performance metrics and task distribution',
        overallProgress: 'Overall Progress',
        totalActiveTasks: 'Total Active Tasks',
        closedProjects: 'Closed Projects',
        statusDistribution: 'Status Distribution',
        priorityAnalytics: 'Priority Analytics',
        performanceOptimization: 'Performance Optimization',
        performanceDesc: 'Based on current velocity, you might finish projects earlier',
        viewReports: 'View Detailed Reports',

        // AI Planner
        aiProjectPlanner: 'AI Project Planner',
        aiDescription: 'Transform your ideas into a structured roadmap in seconds',
        projectName: 'Project Name',
        projectNamePlaceholder: 'e.g. Mobile App Launch',
        yourGoals: 'What are your goals?',
        goalsPlaceholder: 'Describe what you want to achieve...',
        generateBlueprint: 'Generate Blueprint',
        thinking: 'Thinking...',
        aiGeneratedPlan: 'AI generated plan',
        saveProject: 'Convert to Official Project',
        saving: 'Saving Project...',
        savedSuccess: 'Project Saved Successfully!',

        // Projects
        manageProjects: 'Manage and track your active initiatives',
        newProject: 'New Project',
        aiPlanning: 'AI Planning',
        searchProjects: 'Search projects...',
        noProjectsFound: 'No projects match your search',
        clearFilter: 'Clear Filter',
        completionRate: 'Completion Rate',
        daysRemaining: 'days remaining',

        // Gantt
        enterpriseGantt: 'Enterprise Gantt',
        manageResources: 'Manage team resources and dependencies',
        exportPDF: 'Export PDF',
        allProjects: 'All Projects',
        projectProgress: 'Project Progress',
        totalTasks: 'Total Tasks',
        criticalOverdue: 'Critical Overdue',
        activeTeam: 'Active Team',
        taskList: 'Task List',
        loadingTimeline: 'Loading Timeline...',
        noTasksFound: 'No tasks found',

        // Task Modal
        priority: 'Priority',
        estimatedTime: 'Estimated Time',
        hours: 'HOURS',
        startDate: 'START',
        dueDate: 'DUE DATE',
        status: 'STATUS',
        todo: 'To Do',
        inProgress: 'In Progress',
        review: 'Review',
        done: 'Done',
        close: 'CLOSE',
        syncing: 'SYNCING...',

        // Common
        menu: 'MENU',
        light: 'Light',
        dark: 'Dark',
        save: 'Save',
        cancel: 'Cancel',
        delete: 'Delete',
        edit: 'Edit',
        loading: 'Loading...',
        error: 'Error occurred',
        success: 'Success!',

        // Login/Register
        login: 'Login',
        register: 'Register',
        email: 'Email Address',
        password: 'Password',
        confirmPassword: 'Confirm Password',
        dontHaveAccount: "Don't have an account?",
        alreadyHaveAccount: 'Already have an account?',
        signUp: 'Sign Up',
        invalidCredentials: 'Invalid email or password',

        // Notifications
        notifications: 'Notifications',
        noNotifications: 'No notifications yet',
        markAsRead: 'Mark as read',

        // Workspace
        workspace: 'Workspace',
        workspaces: 'Workspaces',
        selectWorkspace: 'Select Workspace',
        newWorkspace: 'New Workspace',
        workspaceName: 'Workspace name...',
        create: 'Create',
        workspaceSettings: 'Workspace Settings',
        workspaceSettingsDesc: 'Manage your workspace name, members, and access.',
        generalInfo: 'General Information',
        members: 'Members',
        description: 'Description',
        noDescription: 'No description provided',
        dangerZone: 'Danger Zone',
        deleteWorkspace: 'Delete this workspace',
        deleteWorkspaceDesc: 'This action cannot be undone. All projects and data will be permanently deleted.',
        confirmDeleteWorkspace: 'Delete Workspace',
        typeWorkspaceName: 'Type the workspace name to confirm:',
        changesSaved: 'Changes saved successfully!',
        removeMember: 'Remove Member',
        confirmRemoveMember: 'Remove this member from the workspace?',
        allWorkspaces: 'All Workspaces',
        pending: 'Pending',
    },

    ar: {
        // ar:
        settings: 'الإعدادات',
        manageAccount: 'إدارة إعدادات حسابك',
        profile: 'الملف الشخصي',
        security: 'الأمان',
        preferences: 'التفضيلات',
        fullName: 'الاسم الكامل',
        bio: 'السيرة الذاتية',
        tellUsAboutYourself: 'حدثنا عن نفسك...',
        saveChanges: 'حفظ التغييرات',
        saving: 'جاري الحفظ...',
        profileUpdated: 'تم تحديث الملف الشخصي بنجاح!',
        currentPassword: 'كلمة المرور الحالية',
        newPassword: 'كلمة المرور الجديدة',
        updatePassword: 'تحديث كلمة المرور',
        updating: 'جاري التحديث...',
        passwordUpdated: 'تم تحديث كلمة المرور بنجاح!',
        passwordsDoNotMatch: 'كلمتا المرور غير متطابقتين',
        passwordTooShort: 'يجب أن تكون كلمة المرور 6 أحرف على الأقل',
        emailNotifications: 'إشعارات البريد الإلكتروني',
        emailNotificationsDesc: 'استلام التحديثات عبر البريد الإلكتروني',
        pushNotifications: 'الإشعارات الفورية',
        pushNotificationsDesc: 'الحصول على إشعارات فورية',
        taskReminders: 'تذكيرات المهام',
        taskRemindersDesc: 'تذكير بالمهام القادمة',
        teamUpdates: 'تحديثات الفريق',
        teamUpdatesDesc: 'البقاء على اطلاع بأنشطة الفريق',
        darkMode: 'الوضع الداكن',
        darkModeDesc: 'التبديل بين الوضع الفاتح والداكن',
        language: 'اللغة',
        languageDesc: 'اختر لغتك المفضلة',
        avatarUpdated: 'تم تحديث الصورة الشخصية بنجاح!',
        uploading: 'جاري الرفع...',
        appName: 'مدير المشاريع',
        menu: 'القائمة',
        light: 'فاتح',
        dark: 'داكن',
        dashboard: 'لوحة التحكم',
        projects: 'المشاريع',
        ganttChart: 'مخطط جانت',
        analytics: 'التحليلات',
        aiPlanner: 'المخطط الذكي',
        team: 'الفريق',
        signOut: 'تسجيل خروج',
        online: 'متصل',

        // Dashboard
        welcomeBack: 'مرحباً بعودتك',
        yourProjectsSummary: 'إليك ملخص أداء مشاريعك',
        projects_count: 'المشاريع',
        pendingTasks: 'المهام المعلقة',
        completedTasks: 'المهام المنجزة',
        needsAttention: 'بحاجة لاهتمام',
        recentActivity: 'النشاط الأخير',
        noRecentActivity: 'لا توجد نشاطات حديثة',
        smartPlanning: 'التخطيط الذكي',
        smartPlanningDesc: 'استخدم الذكاء الاصطناعي لتخطيط مشروعك القادم',
        startPlanning: 'ابدأ التخطيط الآن',

        // Analytics
        workspaceInsights: 'رؤى مساحة العمل',
        realTimeMetrics: 'مقاييس الأداء الفوري وتوزيع المهام',
        overallProgress: 'التقدم العام',
        totalActiveTasks: 'إجمالي المهام النشطة',
        closedProjects: 'المشاريع المنجزة',
        statusDistribution: 'توزيع الحالات',
        priorityAnalytics: 'تحليلات الأولوية',
        performanceOptimization: 'تحسين الأداء',
        performanceDesc: 'بناءً على السرعة الحالية، قد تنهي المشاريع مبكراً',
        viewReports: 'عرض التقارير المفصلة',

        // AI Planner
        aiProjectPlanner: 'المخطط بالذكاء الاصطناعي',
        aiDescription: 'حوّل أفكارك إلى خريطة طريق منظمة في ثوانٍ',
        projectName: 'اسم المشروع',
        projectNamePlaceholder: 'مثال: إطلاق تطبيق جوال',
        yourGoals: 'ما هي أهدافك؟',
        goalsPlaceholder: 'صف ما تريد تحقيقه...',
        generateBlueprint: 'إنشاء المخطط',
        thinking: 'يفكر...',
        aiGeneratedPlan: 'مخطط تم إنشاؤه بواسطة الذكاء الاصطناعي',
        saveProject: 'تحويل إلى مشروع رسمي',
        saving: 'جاري حفظ المشروع...',
        savedSuccess: 'تم حفظ المشروع بنجاح!',

        // Projects
        manageProjects: 'أدر وتابع تقدم مبادراتك النشطة',
        newProject: 'مشروع جديد',
        aiPlanning: 'تخطيط بالذكاء الاصطناعي',
        searchProjects: 'ابحث عن مشروع...',
        noProjectsFound: 'لم نجد أي مشاريع تطابق بحثك',
        clearFilter: 'إلغاء الفلترة',
        completionRate: 'نسبة الإنجاز',
        daysRemaining: 'أيام متبقية',

        teamDescription: 'إدارة أعضاء فريقك ودعوة متعاونين جدد',
        inviteMember: 'دعوة عضو',
        totalMembers: 'إجمالي الأعضاء',
        activeMembers: 'الأعضاء النشطون',
        admins: 'المدراء',
        pendingInvites: 'الدعوات المعلقة',
        searchMembers: 'ابحث عن أعضاء...',
        noMembersFound: 'لم يتم العثور على أعضاء',
        inviteFirstMember: 'دعوة أول عضو في فريقك',
        inviteTeamMember: 'دعوة عضو للفريق',
        emailAddress: 'البريد الإلكتروني',
        personalMessage: 'رسالة شخصية',
        optional: 'اختياري',
        inviteMessagePlaceholder: 'مرحباً! أرغب في دعوتك للانضمام إلى فريقنا...',
        sendInvite: 'إرسال الدعوة',
        sending: 'جاري الإرسال...',
        inviteSent: 'تم إرسال الدعوة!',
        inviteSentTo: 'تم إرسال الدعوة إلى',
        inviteError: 'فشل إرسال الدعوة',
        emailRequired: 'البريد الإلكتروني مطلوب',
        invalidEmail: 'يرجى إدخال بريد إلكتروني صحيح',
        confirmRemove: 'هل تريد إزالة هذا العضو؟',
        remove: 'إزالة',
        makeManager: 'ترقية إلى مشرف',
        makeMember: 'تحويل إلى عضو',
        joined: 'انضم',
        tasks: 'المهام',
        completed: 'مكتمل',
        projects: 'المشاريع',

        // Gantt
        enterpriseGantt: 'مخطط جانت المتقدم',
        manageResources: 'إدارة موارد الفريق والتبعيات',
        exportPDF: 'تصدير PDF',
        allProjects: 'جميع المشاريع',
        projectProgress: 'تقدم المشروع',
        totalTasks: 'إجمالي المهام',
        criticalOverdue: 'متأخرة حرجة',
        activeTeam: 'الفريق النشط',
        taskList: 'قائمة المهام',
        loadingTimeline: 'جاري تحميل الجدول الزمني...',
        noTasksFound: 'لا توجد مهام',

        // Task Modal
        priority: 'الأولوية',
        estimatedTime: 'الوقت المقدر',
        hours: 'ساعة',
        startDate: 'تاريخ البدء',
        dueDate: 'تاريخ الاستحقاق',
        status: 'الحالة',
        todo: 'قيد الانتظار',
        inProgress: 'قيد التنفيذ',
        review: 'مراجعة',
        done: 'مكتمل',
        close: 'إغلاق',
        syncing: 'جاري المزامنة...',

        // Common
        save: 'حفظ',
        cancel: 'إلغاء',
        delete: 'حذف',
        edit: 'تعديل',
        loading: 'جاري التحميل...',
        error: 'حدث خطأ',
        success: 'تم بنجاح!',

        // Login/Register
        login: 'تسجيل الدخول',
        register: 'إنشاء حساب',
        email: 'البريد الإلكتروني',
        password: 'كلمة المرور',
        confirmPassword: 'تأكيد كلمة المرور',
        dontHaveAccount: 'ليس لديك حساب؟',
        alreadyHaveAccount: 'لديك حساب بالفعل؟',
        signUp: 'إنشاء حساب',
        invalidCredentials: 'البريد الإلكتروني أو كلمة المرور غير صحيحة',

        // Notifications
        notifications: 'الإشعارات',
        noNotifications: 'لا توجد إشعارات',
        markAsRead: 'تحديد كمقروء',

        // Workspace
        workspace: 'مساحة العمل',
        workspaces: 'مساحات العمل',
        selectWorkspace: 'اختر مساحة عمل',
        newWorkspace: 'مساحة عمل جديدة',
        workspaceName: 'اسم المساحة...',
        create: 'إنشاء',
        workspaceSettings: 'إعدادات مساحة العمل',
        workspaceSettingsDesc: 'إدارة اسم مساحة العمل والأعضاء وصلاحيات الوصول.',
        generalInfo: 'المعلومات العامة',
        members: 'الأعضاء',
        description: 'الوصف',
        noDescription: 'لا يوجد وصف',
        dangerZone: 'منطقة الخطر',
        deleteWorkspace: 'حذف مساحة العمل',
        deleteWorkspaceDesc: 'هذا الإجراء لا يمكن التراجع عنه. سيتم حذف جميع المشاريع والبيانات نهائياً.',
        confirmDeleteWorkspace: 'تأكيد حذف مساحة العمل',
        typeWorkspaceName: 'اكتب اسم مساحة العمل للتأكيد:',
        changesSaved: 'تم حفظ التغييرات بنجاح!',
        removeMember: 'إزالة عضو',
        confirmRemoveMember: 'إزالة هذا العضو من مساحة العمل؟',
        allWorkspaces: 'جميع مساحات العمل',
        pending: 'معلق',
    }
};

const LanguageContext = createContext();

export function LanguageProvider({ children }) {
    // قراءة اللغة المخزنة
    const [language, setLanguage] = useState(() => {
        const saved = localStorage.getItem('language');
        return saved === 'ar' ? 'ar' : 'en';
    });

    const [dir, setDir] = useState(language === 'ar' ? 'rtl' : 'ltr');

    // تطبيق اللغة والاتجاه على الصفحة
    useEffect(() => {
        localStorage.setItem('language', language);
        setDir(language === 'ar' ? 'rtl' : 'ltr');
        document.documentElement.dir = language === 'ar' ? 'rtl' : 'ltr';
        document.documentElement.lang = language;
    }, [language]);

    const toggleLanguage = () => {
        setLanguage(prev => prev === 'en' ? 'ar' : 'en');
    };

    const t = (key) => {
        return translations[language][key] || translations.en[key] || key;
    };

    return (
        <LanguageContext.Provider value={{ language, dir, toggleLanguage, t }}>
            {children}
        </LanguageContext.Provider>
    );
}

export function useLanguage() {
    const context = useContext(LanguageContext);
    if (!context) {
        throw new Error('useLanguage must be used within a LanguageProvider');
    }
    return context;
}