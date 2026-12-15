/**
 * Franchise Ready (فرنشايز ريدي السعودية) - Executive Tracker Controller
 * Fully Bilingual: English (LTR) & Arabic (RTL),
 * Server-Verified Authentication & Role-Based Access Control (Admin & User),
 * Dynamic Client / Department Selection and Creation,
 * Responsive UI (Mobile, Tablet, Desktop), Print/PDF, CSV Export, and Search/Filters.
 */

(function () {
  'use strict';

  // Storage Keys
  const STORAGE_KEY = 'franchise_ready_tracker_v1';
  const LANG_STORAGE_KEY = 'franchise_ready_lang';
  const USERS_STORAGE_KEY = 'franchise_ready_users_v2';
  const SESSION_STORAGE_KEY = 'franchise_ready_auth_session';
  const DEPTS_STORAGE_KEY = 'franchise_ready_departments_v2';

  // No hardcoded plaintext passwords in frontend code
  const DEFAULT_USERS = [];

  // Default Departments
  const DEFAULT_DEPARTMENTS = [
    'Business Development',
    'Events & Exhibitions',
    'Operations & Logistics',
    'Marketing & Brand',
    'Quality & Compliance',
    'Franchise Operations',
    'Hospitality & Catering Division'
  ];

  // Translation Dictionaries (English & Arabic)
  const i18n = {
    en: {
      langToggleText: 'العربية',
      appTitle: 'Project & Updates Tracker',
      liveStatus: 'Live Status',
      appSubtitle: 'Franchise Ready Saudi Arabia • فرنشايز ريدي • Executive Oversight of Active Initiatives & Milestone Progress',
      printPdf: 'Print / Export PDF',
      exportCsv: 'Export CSV',
      newProject: 'New Project',
      kpiTotal: 'TOTAL PROJECTS',
      kpiInProgress: 'IN PROGRESS',
      kpiDelayed: 'DELAYED / URGENT',
      kpiOverdue: 'OVERDUE',
      kpiCompleted: 'COMPLETED',
      kpiRejected: 'REJECTED',
      searchPlaceholder: 'Search project name, department, manager, or updates...',
      filterAll: 'All Projects',
      filterInProgress: 'In Progress',
      filterDelayed: 'Delayed / Urgent',
      filterOverdue: 'Overdue',
      filterCompleted: 'Completed',
      filterRejected: 'Rejected',
      colDept: 'CLIENT / DEPARTMENT',
      colManager: 'PROJECT MANAGER',
      colStatus: 'STATUS',
      colProgress: 'PROGRESS',
      colUpdates: 'LATEST UPDATES',
      colDate: 'DUE DATE',
      colActions: 'ACTIONS',
      emptyTitle: 'No projects found',
      emptyDesc: 'No project matches your search or filter criteria. Try resetting filters or adding a new project.',
      btnAddProject: '+ Add New Project',
      legendOnTrack: 'On Track / In Progress',
      legendDelayed: 'Critical / Delayed Action Required',
      inlineEditHint: 'Click directly on any Latest Update cell to edit inline',
      resetSampleData: 'Reset Sample Data',
      updatedPrefix: 'Updated',
      modalAddTitle: 'Add New Project',
      modalEditPrefix: 'Edit Project',
      lblProjectCode: 'PROJECT CODE',
      btnAddCode: 'Custom Code',
      badgeAutoId: 'Auto Database ID',
      hintProjectCodeAuto: 'Assigned automatically from the database when created.',
      hintProjectCodeLocked: 'Database ID assigned to this project (read-only).',
      hintProjectCodeSelect: 'Choose Auto for next sequential code (FRDY-11, FRDY-12...) or select FRDY-01 to FRDY-10+.',
      hintProjectCodeEdit: 'Keep the current code, choose another available code, or pick Auto.',
      phCustomCode: 'e.g., 15 or FRDY-15',
      toastCodeAdded: 'Project code added',
      lblProjectName: 'PROJECT NAME',
      phProjectName: 'Enter full project title...',
      lblDepartment: 'CLIENT / DEPARTMENT',
      phDepartment: 'e.g., Hospitality & Catering Division',
      btnAddDept: 'Add Department',
      btnSaveDept: 'Add',
      lblManager: 'PROJECT MANAGER',
      phManager: 'e.g., Sarah Al-Mansoor',
      lblStatus: 'STATUS',
      optInProgress: 'In Progress',
      optDelayed: 'Delayed / Urgent',
      optCompleted: 'Completed',
      optRejected: 'Rejected',
      lblDueDate: 'DUE DATE',
      lblProgress: 'PROGRESS',
      lblUpdates: 'LATEST UPDATES',
      phUpdates: 'Summarize recent milestones, blockers, or next action items...',
      btnCancel: 'Cancel',
      btnSaveProject: 'Save Project',
      inlineModalTitle: 'Edit Latest Update',
      lblInlineUpdate: 'LATEST OPERATIONAL UPDATE',
      phInlineUpdate: 'Type operational update...',
      btnUpdateNow: 'Update Now',
      deleteModalTitle: 'Delete Project',
      deleteConfirmPrefix: 'Are you sure you want to remove project',
      deleteWarning: 'This action cannot be undone.',
      btnConfirmDelete: 'Delete Project',
      printTitle: 'FRANCHISE READY SAUDI ARABIA • فرنشايز ريدي',
      printSub: 'EXECUTIVE PROJECT & OPERATIONAL UPDATES REPORT',
      printGen: 'Generated on',
      printPortal: 'Executive Management Portal',
      quickEditHint: '✎ Quick Edit',
      progressText: 'Progress',
      menuManageUsers: 'Manage Users',
      menuDownloadBackup: 'Download DB Backup',
      menuChangePassword: 'Change Password',
      menuStandaloneLogin: 'Login Page',
      viewOnlyLabel: 'View Only',
      overdueLabel: 'Overdue',
      linkOpenLoginPage: 'Open Dedicated Login Page →',
      menuLogout: 'Sign Out',
      modalLoginTitle: 'Executive Portal Sign In',
      lblUsername: 'Username',
      lblPassword: 'Password',
      lblFullName: 'Full Name',
      lblRole: 'Role',
      roleAdmin: 'Admin (Full Control)',
      roleUser: 'User (Standard Access)',
      hintDefaultCreds: 'Default Admin Login:',
      btnSignIn: 'Sign In',
      appVersion: 'Version 1.1.0',
      footerBrandName: 'Franchise Ready Saudi Arabia',
      footerBrandDesc: 'Executive Project & Updates Tracker for real-time initiative oversight, milestone progress tracking, and multi-department operational coordination.',
      footerQuickLinks: 'Portal Navigation',
      footerLinkDashboard: 'Executive Dashboard',
      footerSystemInfo: 'System & Security',
      footerSecurityNote: 'Secured Enterprise Portal',
      footerTechNote: 'Bilingual EN / AR RTL • Role-Based Access • Live MySQL Sync',
      footerRights: 'All rights reserved.',
      titleChangePassword: 'Change Password / Profile',
      lblCurrentPassword: 'Current Password',
      lblNewPassword: 'New Password',
      lblConfirmPassword: 'Confirm New Password',
      btnSavePassword: 'Save Password',
      titleUserManagement: 'User Management & Access Control',
      headerRegisteredUsers: 'Registered Users',
      btnAddUser: 'Add New User',
      titleCreateUser: 'Create New User Account',
      btnCreateAccount: 'Create User',
      colUser: 'User',
      colRole: 'Role',
      colCreated: 'Created',
      titleEditUser: 'Edit User & Password',
      titleViewUser: 'User Profile Details',
      hintLeaveBlankKeep: '(Leave blank to keep unchanged)',
      lblEmail: 'Email Address',
      lblStatus: 'Status',
      statusActive: 'Active',
      statusInactive: 'Inactive',
      btnEdit: 'Edit This User',
      toastUserUpdated: 'User and password updated successfully',
      btnClose: 'Close',
      toastSampleRestored: 'Franchise Ready sample projects restored',
      toastProjectSaved: 'Project saved successfully',
      toastProjectAdded: 'New project added to tracker',
      toastProjectUpdated: 'Project updated successfully',
      toastProjectDeleted: 'Project removed successfully',
      toastUpdateSaved: 'Operational update saved',
      toastCsvExported: 'Franchise Ready data exported to CSV',
      toastStorageError: 'Storage error: unable to save changes',
      toastLoginSuccess: 'Welcome back',
      toastLoginError: 'Invalid username or password',
      toastPasswordChanged: 'Password updated successfully',
      toastUserCreated: 'User created successfully',
      toastUserDeleted: 'User deleted successfully',
      toastDeptAdded: 'New department added successfully',
      toastDeptExists: 'Department already exists'
    },
    ar: {
      langToggleText: 'English',
      appTitle: 'نظام متابعة المشاريع والتحديثات',
      liveStatus: 'حالة مباشرة',
      appSubtitle: 'فرنشايز ريدي السعودية • المتابعة التنفيذية للمشاريع النشطة ونسب الإنجاز التشغيلي',
      printPdf: 'طباعة / تصدير PDF',
      exportCsv: 'تصدير CSV',
      newProject: 'مشروع جديد',
      kpiTotal: 'إجمالي المشاريع',
      kpiInProgress: 'قيد التنفيذ',
      kpiDelayed: 'متأخر / عاجل',
      kpiOverdue: 'متجاوز الموعد',
      kpiCompleted: 'مكتمل',
      kpiRejected: 'مرفوض',
      searchPlaceholder: 'البحث عن اسم المشروع، القسم، المدير، أو التحديثات...',
      filterAll: 'جميع المشاريع',
      filterInProgress: 'قيد التنفيذ',
      filterDelayed: 'متأخر / عاجل',
      filterOverdue: 'متجاوز الموعد',
      filterCompleted: 'مكتمل',
      filterRejected: 'مرفوض',
      colDept: 'العميل / القسم',
      colManager: 'مدير المشروع',
      colStatus: 'الحالة',
      colProgress: 'نسبة الإنجاز',
      colUpdates: 'آخر التحديثات التشغيلية',
      colDate: 'تاريخ التسليم',
      colActions: 'الإجراءات',
      emptyTitle: 'لم يتم العثور على مشاريع',
      emptyDesc: 'لا توجد مشاريع تطابق معايير البحث أو التصفية الحالية. جرّب إعادة ضبط الفلاتر أو إضافة مشروع جديد.',
      btnAddProject: '+ إضافة مشروع جديد',
      legendOnTrack: 'تسير حسب الخطة / قيد التنفيذ',
      legendDelayed: 'حرج / يتطلب إجراءات عاجلة',
      inlineEditHint: 'انقر مباشرة على أي خلية لتعديل آخر التحديثات فورياً',
      resetSampleData: 'استعادة البيانات التجريبية',
      updatedPrefix: 'تم التحديث',
      modalAddTitle: 'إضافة مشروع جديد',
      modalEditPrefix: 'تعديل المشروع',
      lblProjectCode: 'كود المشروع',
      btnAddCode: 'كود مخصص',
      badgeAutoId: 'معرّف تلقائي',
      hintProjectCodeAuto: 'يُنشأ تلقائياً من قاعدة البيانات عند حفظ المشروع.',
      hintProjectCodeLocked: 'معرّف قاعدة البيانات الثابت لهذا المشروع (للقراءة فقط).',
      hintProjectCodeSelect: 'اختر تلقائي للتسلسل التالي (FRDY-11، FRDY-12...) أو اختر من FRDY-01 إلى FRDY-10+.',
      hintProjectCodeEdit: 'احتفظ بالكود الحالي أو اختر كوداً متاحاً آخر أو اختر تلقائي.',
      phCustomCode: 'مثال: 15 أو FRDY-15',
      toastCodeAdded: 'تمت إضافة كود المشروع',
      lblProjectName: 'اسم المشروع',
      phProjectName: 'أدخل العنوان الكامل للمشروع...',
      lblDepartment: 'العميل / القسم',
      phDepartment: 'مثال: قسم الضيافة والتموين',
      btnAddDept: 'إضافة قسم',
      btnSaveDept: 'إضافة',
      lblManager: 'مدير المشروع',
      phManager: 'مثال: سارة المنصور',
      lblStatus: 'الحالة',
      optInProgress: 'قيد التنفيذ',
      optDelayed: 'متأخر / عاجل',
      optCompleted: 'مكتمل',
      optRejected: 'مرفوض',
      lblDueDate: 'تاريخ التسليم',
      lblProgress: 'نسبة الإنجاز',
      lblUpdates: 'آخر التحديثات',
      phUpdates: 'ملخص أهم الإنجازات الأخيرة، المعوقات، أو خطوات العمل القادمة...',
      btnCancel: 'إلغاء',
      btnSaveProject: 'حفظ المشروع',
      inlineModalTitle: 'تعديل آخر التحديثات',
      lblInlineUpdate: 'آخر التحديثات التشغيلية',
      phInlineUpdate: 'اكتب التحديث التشغيلي هنا...',
      btnUpdateNow: 'تحديث الآن',
      deleteModalTitle: 'حذف المشروع',
      deleteConfirmPrefix: 'هل أنت متأكد من رغبتك في حذف المشروع',
      deleteWarning: 'لا يمكن التراجع عن هذا الإجراء.',
      btnConfirmDelete: 'تأكيد الحذف',
      printTitle: 'فرنشايز ريدي السعودية • FRANCHISE READY',
      printSub: 'تقرير متابعة المشاريع والتحديثات التشغيلية التنفيذية',
      printGen: 'تم الاستخراج في',
      printPortal: 'بوابة الإدارة التنفيذية',
      quickEditHint: '✎ تعديل سريع',
      progressText: 'الإنجاز',
      menuManageUsers: 'إدارة المستخدمين',
      menuDownloadBackup: 'تحميل نسخة احتياطية (SQL)',
      menuChangePassword: 'تغيير كلمة المرور',
      menuStandaloneLogin: 'صفحة تسجيل الدخول',
      viewOnlyLabel: 'عرض فقط',
      overdueLabel: 'متجاوز الموعد',
      linkOpenLoginPage: 'فتح صفحة تسجيل الدخول المستقلة ←',
      menuLogout: 'تسجيل الخروج',
      modalLoginTitle: 'تسجيل الدخول إلى البوابة التنفيذية',
      lblUsername: 'اسم المستخدم',
      lblPassword: 'كلمة المرور',
      lblFullName: 'الاسم الكامل',
      lblRole: 'الصلاحية',
      roleAdmin: 'مسؤول (تحكم كامل)',
      roleUser: 'مستخدم (صلاحيات أساسية)',
      hintDefaultCreds: 'بيانات تسجيل الدخول الافتراضية:',
      btnSignIn: 'تسجيل الدخول',
      appVersion: 'الإصدار 1.1.0',
      footerBrandName: 'فرنشايز ريدي السعودية',
      footerBrandDesc: 'نظام المتابعة التنفيذية للمشاريع والتحديثات لمراقبة المبادرات ونسب الإنجاز والتنسيق التشغيلي بين الإدارات بشكل مباشر.',
      footerQuickLinks: 'روابط البوابة',
      footerLinkDashboard: 'لوحة التحكم التنفيذية',
      footerSystemInfo: 'النظام والأمان',
      footerSecurityNote: 'بوابة مؤسسية مؤمّنة',
      footerTechNote: 'ثنائي اللغة عربي / إنجليزي • صلاحيات وصول • مزامنة MySQL مباشرة',
      footerRights: 'جميع الحقوق محفوظة.',
      titleChangePassword: 'تغيير كلمة المرور / الملف الشخصي',
      lblCurrentPassword: 'كلمة المرور الحالية',
      lblNewPassword: 'كلمة المرور الجديدة',
      lblConfirmPassword: 'تأكيد كلمة المرور الجديدة',
      btnSavePassword: 'حفظ كلمة المرور',
      titleUserManagement: 'إدارة المستخدمين وصلاحيات الوصول',
      headerRegisteredUsers: 'المستخدمون المسجلون',
      btnAddUser: 'إضافة مستخدم جديد',
      titleCreateUser: 'إنشاء حساب مستخدم جديد',
      btnCreateAccount: 'إنشاء الحساب',
      colUser: 'المستخدم',
      colRole: 'الصلاحية',
      colCreated: 'تاريخ الإنشاء',
      titleEditUser: 'تعديل بيانات المستخدم وكلمة المرور',
      titleViewUser: 'تفاصيل ملف المستخدم',
      hintLeaveBlankKeep: '(اتركه فارغاً للإبقاء على الحالية)',
      lblEmail: 'البريد الإلكتروني',
      lblStatus: 'الحالة',
      statusActive: 'نشط',
      statusInactive: 'غير نشط',
      btnEdit: 'تعديل هذا المستخدم',
      toastUserUpdated: 'تم تحديث بيانات المستخدم وكلمة المرور بنجاح',
      btnClose: 'إغلاق',
      toastSampleRestored: 'تمت استعادة مشاريع فرنشايز ريدي التجريبية',
      toastProjectSaved: 'تم حفظ المشروع بنجاح',
      toastProjectAdded: 'تمت إضافة المشروع الجديد بنجاح',
      toastProjectUpdated: 'تم تحديث بيانات المشروع بنجاح',
      toastProjectDeleted: 'تم حذف المشروع بنجاح',
      toastUpdateSaved: 'تم حفظ التحديث التشغيلي',
      toastCsvExported: 'تم تصدير بيانات فرنشايز ريدي إلى ملف CSV',
      toastStorageError: 'خطأ في التخزين: تعذر حفظ التعديلات',
      toastLoginSuccess: 'مرحباً بك',
      toastLoginError: 'اسم المستخدم أو كلمة المرور غير صحيحة',
      toastPasswordChanged: 'تم تحديث كلمة المرور بنجاح',
      toastUserCreated: 'تم إنشاء المستخدم بنجاح',
      toastUserDeleted: 'تم حذف المستخدم بنجاح',
      toastDeptAdded: 'تمت إضافة القسم الجديد بنجاح',
      toastDeptExists: 'هذا القسم موجود مسبقاً'
    }
  };

  // Sample Data matching Franchise Ready Executive Portfolio (Bilingual)
  const DEFAULT_SAMPLE_PROJECTS = [
    {
      id: 'FRDY-01',
      code: 'FRDY-01',
      name_en: 'Catering & Hospitality Division Launch',
      name_ar: 'إطلاق قطاع الضيافة وخدمات الإعاشة والتموين',
      department: 'Business Development',
      manager_en: 'Khalid Al-Otaibi',
      manager_ar: 'خالد العتيبي',
      status: 'In Progress',
      progress: 85,
      dueDate: '2026-12-05',
      latestUpdates_en: 'Corporate profile and buffet menus finalized; finalizing tableware supplier contracts.',
      latestUpdates_ar: 'تم اعتماد الملف التعريفي وقوائم البوفيه؛ جاري إنهاء عقود موردي أدوات الضيافة الفاخرة.',
      updatedAt_en: '2 hours ago',
      updatedAt_ar: 'منذ ساعتين',
      lastModified: new Date(Date.now() - 2 * 3600 * 1000).toISOString()
    },
    {
      id: 'FRDY-02',
      code: 'FRDY-02',
      name_en: 'Specialty Coffee Bar & Expo Setup',
      name_ar: 'تجهيز ركن القهوة المختصة وجناح المعرض الدولي',
      department: 'Events & Exhibitions',
      manager_en: 'Sarah Al-Mansoor',
      manager_ar: 'سارة المنصور',
      status: 'Delayed / Urgent',
      progress: 60,
      dueDate: '2026-11-28',
      latestUpdates_en: 'Specialty coffee bar equipment shipment delayed at customs; backup local vendor sourced.',
      latestUpdates_ar: 'تأخرت شحنة معدات البار في الجمارك؛ تم توفير مورد محلي بديل للتركيب الفوري.',
      updatedAt_en: 'Today, 10:30 AM',
      updatedAt_ar: 'اليوم، 10:30 صباحاً',
      lastModified: new Date(Date.now() - 4 * 3600 * 1000).toISOString()
    },
    {
      id: 'FRDY-03',
      code: 'FRDY-03',
      name_en: 'Hospitality Operations & Logistics Contract',
      name_ar: 'عقد العمليات التشغيلية وسلاسل الإمداد اللوجستية',
      department: 'Operations & Logistics',
      manager_en: 'Tariq Al-Dossary',
      manager_ar: 'طارق الدوسري',
      status: 'Completed',
      progress: 100,
      dueDate: '2026-11-20',
      latestUpdates_en: 'Annual contract signed and full daily hospitality operations commenced with zero issues.',
      latestUpdates_ar: 'تم توقيع العقد السنوي وبدء عمليات الضيافة اليومية المتكاملة بنجاح تام وبدون أي معوقات.',
      updatedAt_en: 'Yesterday',
      updatedAt_ar: 'أمس',
      lastModified: new Date(Date.now() - 24 * 3600 * 1000).toISOString()
    },
    {
      id: 'FRDY-04',
      code: 'FRDY-04',
      name_en: 'Brand Identity & Omni-Channel Campaign',
      name_ar: 'الهوية البصرية والحملة التسويقية متعددة القنوات',
      department: 'Marketing & Brand',
      manager_en: 'Noura Al-Ghamdi',
      manager_ar: 'نورة الغامدي',
      status: 'In Progress',
      progress: 45,
      dueDate: '2026-12-15',
      latestUpdates_en: 'Brand identity assets completed; social media campaign launched across regional platforms.',
      latestUpdates_ar: 'تم استكمال أصول الهوية البصرية وإطلاق الحملة الإعلانية عبر المنصات الإقليمية المستهدفة.',
      updatedAt_en: 'Nov 21, 2026',
      updatedAt_ar: '21 نوفمبر 2026',
      lastModified: new Date('2026-11-21T09:00:00').toISOString()
    },
    {
      id: 'FRDY-05',
      code: 'FRDY-05',
      name_en: 'Food Safety & Hygiene Compliance Audit',
      name_ar: 'تدقيق السلامة الغذائية ومعايير الامتثال والرقابة',
      department: 'Quality & Compliance',
      manager_en: 'Dr. Faisal Al-Harbi',
      manager_ar: 'د. فيصل الحربي',
      status: 'In Progress',
      progress: 70,
      dueDate: '2026-12-01',
      latestUpdates_en: 'Internal hygiene audit conducted; final ISO certification assessment scheduled for next week.',
      latestUpdates_ar: 'تم تنفيذ التدقيق الداخلي للنظافة والسلامة؛ والتقييم النهائي لشهادة الآيزو مجدول للأسبوع القادم.',
      updatedAt_en: 'Nov 18, 2026',
      updatedAt_ar: '18 نوفمبر 2026',
      lastModified: new Date('2026-11-18T14:30:00').toISOString()
    }
  ];

  // Application State
  let currentLang = 'en';
  let currentUser = null; // { id, username, fullName, role }
  let currentViewedUser = null;
  let usersList = [];
  let departmentsList = [];
  let projects = [];
  let nextAutoProjectCode = '';
  let liveUsedProjectCodes = null;
  let customProjectCodes = [];
  let activeEditingProjectCode = '';
  let currentFilter = 'all';
  let searchQuery = '';
  let sortColumn = 'code';
  let sortDirection = 'asc'; // 'asc' | 'desc'
  let deleteTargetId = null;

  // DOM Elements Cache
  const el = {
    htmlRoot: document.getElementById('htmlRoot'),
    btnLangToggle: document.getElementById('btnLangToggle'),
    langText: document.getElementById('langText'),
    dateText: document.getElementById('dateText'),
    btnPrint: document.getElementById('btnPrint'),
    btnExportCSV: document.getElementById('btnExportCSV'),
    btnOpenNewModal: document.getElementById('btnOpenNewModal'),
    fabNewProject: document.getElementById('fabNewProject'),
    printDateStamp: document.getElementById('printDateStamp'),

    // User Session
    btnUserMenu: document.getElementById('btnUserMenu'),
    userDropdownMenu: document.getElementById('userDropdownMenu'),
    userMiniAvatar: document.getElementById('userMiniAvatar'),
    userNameLabel: document.getElementById('userNameLabel'),
    userRoleBadge: document.getElementById('userRoleBadge'),
    dropdownUserFullName: document.getElementById('dropdownUserFullName'),
    dropdownUserRole: document.getElementById('dropdownUserRole'),
    btnOpenUserManagement: document.getElementById('btnOpenUserManagement'),
    btnDownloadBackup: document.getElementById('btnDownloadBackup'),
    btnOpenChangePassword: document.getElementById('btnOpenChangePassword'),
    btnLogout: document.getElementById('btnLogout'),

    // KPIs
    kpiTotal: document.getElementById('kpiTotal'),
    kpiInProgress: document.getElementById('kpiInProgress'),
    kpiDelayed: document.getElementById('kpiDelayed'),
    kpiOverdue: document.getElementById('kpiOverdue'),
    kpiCompleted: document.getElementById('kpiCompleted'),
    kpiRejected: document.getElementById('kpiRejected'),

    // Filter counts
    countAll: document.getElementById('countAll'),
    countInProgress: document.getElementById('countInProgress'),
    countDelayed: document.getElementById('countDelayed'),
    countOverdue: document.getElementById('countOverdue'),
    countCompleted: document.getElementById('countCompleted'),
    countRejected: document.getElementById('countRejected'),

    // Search & Filters
    searchInput: document.getElementById('searchInput'),
    btnClearSearch: document.getElementById('btnClearSearch'),
    filterButtons: document.querySelectorAll('.filter-btn'),

    // Table
    table: document.getElementById('projectsTable'),
    tableBody: document.getElementById('projectsTableBody'),
    emptyState: document.getElementById('emptyState'),
    btnEmptyCreate: document.getElementById('btnEmptyCreate'),
    lastSyncTime: document.getElementById('lastSyncTime'),
    sortHeaders: document.querySelectorAll('th.sortable'),

    // Project Modal
    projectModal: document.getElementById('projectModal'),
    modalTitle: document.getElementById('modalTitle'),
    btnCloseModal: document.getElementById('btnCloseModal'),
    btnCancelModal: document.getElementById('btnCancelModal'),
    projectForm: document.getElementById('projectForm'),
    editProjectId: document.getElementById('editProjectId'),
    projectCode: document.getElementById('projectCode'),
    projectCodeHint: document.getElementById('projectCodeHint'),
    btnToggleAddCode: document.getElementById('btnToggleAddCode'),
    inlineAddCodeBox: document.getElementById('inlineAddCodeBox'),
    newCodeInput: document.getElementById('newCodeInput'),
    btnConfirmAddCode: document.getElementById('btnConfirmAddCode'),
    btnCancelAddCode: document.getElementById('btnCancelAddCode'),
    projectName: document.getElementById('projectName'),
    clientDepartmentSelect: document.getElementById('clientDepartmentSelect'),
    btnToggleAddDept: document.getElementById('btnToggleAddDept'),
    inlineAddDeptBox: document.getElementById('inlineAddDeptBox'),
    newDeptInput: document.getElementById('newDeptInput'),
    btnConfirmAddDept: document.getElementById('btnConfirmAddDept'),
    btnCancelAddDept: document.getElementById('btnCancelAddDept'),
    projectManager: document.getElementById('projectManager'),
    projectStatus: document.getElementById('projectStatus'),
    dueDate: document.getElementById('dueDate'),
    progressRange: document.getElementById('progressRange'),
    progressValBadge: document.getElementById('progressValBadge'),
    latestUpdates: document.getElementById('latestUpdates'),

    // Inline Update Modal
    inlineEditModal: document.getElementById('inlineEditModal'),
    inlineModalTitle: document.getElementById('inlineModalTitle'),
    btnCloseInlineModal: document.getElementById('btnCloseInlineModal'),
    btnCancelInline: document.getElementById('btnCancelInline'),
    inlineEditForm: document.getElementById('inlineEditForm'),
    inlineProjectId: document.getElementById('inlineProjectId'),
    inlineProjectInfo: document.getElementById('inlineProjectInfo'),
    inlineUpdateText: document.getElementById('inlineUpdateText'),

    // Delete Modal
    deleteConfirmModal: document.getElementById('deleteConfirmModal'),
    deleteProjectName: document.getElementById('deleteProjectName'),
    btnCloseDeleteModal: document.getElementById('btnCloseDeleteModal'),
    btnCancelDelete: document.getElementById('btnCancelDelete'),
    btnConfirmDelete: document.getElementById('btnConfirmDelete'),

    // Login Modal
    loginModal: document.getElementById('loginModal'),
    loginForm: document.getElementById('loginForm'),
    loginUsername: document.getElementById('loginUsername'),
    loginPassword: document.getElementById('loginPassword'),
    loginErrorAlert: document.getElementById('loginErrorAlert'),
    btnCloseLoginModal: document.getElementById('btnCloseLoginModal'),
    btnGuestLogin: document.getElementById('btnGuestLogin'),

    // Change Password Modal
    changePasswordModal: document.getElementById('changePasswordModal'),
    changePasswordForm: document.getElementById('changePasswordForm'),
    profileUsername: document.getElementById('profileUsername'),
    profileFullName: document.getElementById('profileFullName'),
    currentPassword: document.getElementById('currentPassword'),
    newPassword: document.getElementById('newPassword'),
    confirmNewPassword: document.getElementById('confirmNewPassword'),
    btnCloseChangePassModal: document.getElementById('btnCloseChangePassModal'),
    btnCancelChangePass: document.getElementById('btnCancelChangePass'),

    // User Management Modal
    userManagementModal: document.getElementById('userManagementModal'),
    btnCloseUserMgmtModal: document.getElementById('btnCloseUserMgmtModal'),
    btnCloseUserMgmtBottom: document.getElementById('btnCloseUserMgmtBottom'),
    btnToggleAddUserForm: document.getElementById('btnToggleAddUserForm'),
    addUserCard: document.getElementById('addUserCard'),
    addUserForm: document.getElementById('addUserForm'),
    newUsername: document.getElementById('newUsername'),
    newUserFullName: document.getElementById('newUserFullName'),
    newUserPassword: document.getElementById('newUserPassword'),
    newUserRole: document.getElementById('newUserRole'),
    btnCancelAddUser: document.getElementById('btnCancelAddUser'),
    usersTableBody: document.getElementById('usersTableBody'),

    // Edit User Modal
    editUserModal: document.getElementById('editUserModal'),
    editUserForm: document.getElementById('editUserForm'),
    editUserId: document.getElementById('editUserId'),
    editUserOriginalUsername: document.getElementById('editUserOriginalUsername'),
    editUserUsername: document.getElementById('editUserUsername'),
    editUserFullName: document.getElementById('editUserFullName'),
    editUserEmail: document.getElementById('editUserEmail'),
    editUserRole: document.getElementById('editUserRole'),
    editUserStatus: document.getElementById('editUserStatus'),
    editUserPassword: document.getElementById('editUserPassword'),
    btnToggleEditUserPass: document.getElementById('btnToggleEditUserPass'),
    btnCloseEditUserModal: document.getElementById('btnCloseEditUserModal'),
    btnCancelEditUser: document.getElementById('btnCancelEditUser'),

    // View User Modal
    viewUserModal: document.getElementById('viewUserModal'),
    viewUserAvatar: document.getElementById('viewUserAvatar'),
    viewUserFullName: document.getElementById('viewUserFullName'),
    viewUserUsername: document.getElementById('viewUserUsername'),
    viewUserRoleBadge: document.getElementById('viewUserRoleBadge'),
    viewUserEmail: document.getElementById('viewUserEmail'),
    viewUserStatus: document.getElementById('viewUserStatus'),
    viewUserCreated: document.getElementById('viewUserCreated'),
    btnCloseViewUserModal: document.getElementById('btnCloseViewUserModal'),
    btnCloseViewUserBottom: document.getElementById('btnCloseViewUserBottom'),
    btnEditFromView: document.getElementById('btnEditFromView'),

    // Toasts
    toastContainer: document.getElementById('toastContainer')
  };

  /**
   * Ensure #projectCode is always a <select> dropdown (self-heals if a stale cached HTML had <input>)
   */
  function ensureProjectCodeSelect() {
    let field = document.getElementById('projectCode');
    if (field && field.tagName !== 'SELECT') {
      const select = document.createElement('select');
      select.id = 'projectCode';
      select.className = 'form-control project-code-select';
      select.required = true;
      if (field.parentNode && !field.parentNode.classList.contains('select-wrapper')) {
        const wrapper = document.createElement('div');
        wrapper.className = 'select-wrapper';
        field.parentNode.replaceChild(wrapper, field);
        wrapper.appendChild(select);
      } else if (field.parentNode) {
        field.parentNode.replaceChild(select, field);
      }
      field = select;
    }

    if (field) {
      field.disabled = false;
      field.required = true;
      field.classList.remove('form-control-readonly');
      field.classList.add('project-code-select');
      if (!field.dataset.codeChangeBound) {
        field.dataset.codeChangeBound = '1';
        field.addEventListener('change', () => {
          showFieldError('errProjectCode', '');
        });
      }
    }

    const staleAvailability = document.getElementById('projectCodeAvailability');
    if (staleAvailability) {
      staleAvailability.remove();
    }

    el.projectCode = field;
    return field;
  }

  function getAllExistingProjectCodes() {
    const seen = new Set();
    const list = [];
    const addCode = (raw) => {
      if (!raw) return;
      const norm = String(raw).trim().toUpperCase();
      if (!norm || seen.has(norm)) return;
      seen.add(norm);
      list.push(norm);
    };

    if (Array.isArray(liveUsedProjectCodes)) {
      liveUsedProjectCodes.forEach(addCode);
    }
    projects.forEach(p => addCode(p.code));
    return list;
  }

  function populateProjectCodeDropdown(selectedValue = null, currentProjectCode = '') {
    const select = ensureProjectCodeSelect();
    if (!select) return;

    const existingCodes = getAllExistingProjectCodes();
    const helper = window.ProjectCodeSelect;
    const computedAuto = helper && typeof helper.computeNextFrdyCode === 'function'
      ? helper.computeNextFrdyCode(existingCodes)
      : generateNextCode();

    const effectiveAuto = (nextAutoProjectCode && !existingCodes.includes(String(nextAutoProjectCode).trim().toUpperCase()))
      ? String(nextAutoProjectCode).trim().toUpperCase()
      : computedAuto;

    let options;
    if (helper && typeof helper.buildFrdyDropdownOptions === 'function') {
      options = helper.buildFrdyDropdownOptions({
        existingCodes,
        nextAutoCode: effectiveAuto,
        selectedCode: selectedValue,
        currentProjectCode,
        minCount: 10,
        extraCodes: customProjectCodes,
        lang: currentLang
      });
    } else {
      options = [{
        value: 'AUTO',
        label: currentLang === 'ar' ? `تلقائي (التالي: ${effectiveAuto})` : `Auto (Next: ${effectiveAuto})`,
        disabled: false,
        selected: !selectedValue || selectedValue === 'AUTO'
      }];
      for (let i = 1; i <= 10; i++) {
        const c = `FRDY-${String(i).padStart(2, '0')}`;
        const inUse = existingCodes.includes(c) && c !== String(currentProjectCode).toUpperCase();
        options.push({
          value: c,
          label: inUse ? `${c} (In Use)` : c,
          disabled: inUse,
          selected: !inUse && String(selectedValue || '').toUpperCase() === c
        });
      }
    }

    select.innerHTML = '';
    options.forEach(optCfg => {
      const opt = document.createElement('option');
      opt.value = optCfg.value;
      opt.textContent = optCfg.label;
      opt.disabled = !!optCfg.disabled;
      if (optCfg.selected) {
        opt.selected = true;
      }
      select.appendChild(opt);
    });

    const selectedOpt = options.find(o => o.selected);
    if (selectedOpt) {
      select.value = selectedOpt.value;
    }
  }

  function handleAddCustomProjectCode() {
    if (!el.newCodeInput) return;
    showFieldError('errProjectCode', '');

    const raw = el.newCodeInput.value.trim();
    if (!raw) return;

    const helper = window.ProjectCodeSelect;
    const normalized = helper && typeof helper.normalizeCustomProjectCode === 'function'
      ? helper.normalizeCustomProjectCode(raw)
      : raw.toUpperCase();

    const isValidFormat = helper && typeof helper.isValidProjectCodeFormat === 'function'
      ? helper.isValidProjectCodeFormat(normalized)
      : /^[A-Z0-9][A-Z0-9\-_]{1,49}$/.test(normalized);

    if (!normalized || normalized === 'AUTO' || !isValidFormat) {
      showFieldError(
        'errProjectCode',
        currentLang === 'ar'
          ? 'صيغة الكود غير صالحة (مثال: 15 أو FRDY-15)'
          : 'Invalid code format. Enter a number like 15 or a code like FRDY-15.'
      );
      return;
    }

    const currentNorm = String(activeEditingProjectCode || '').trim().toUpperCase();
    const existingCodes = getAllExistingProjectCodes();
    const takenByOther = existingCodes.includes(normalized) && normalized !== currentNorm;
    if (takenByOther) {
      showFieldError(
        'errProjectCode',
        currentLang === 'ar'
          ? `كود المشروع '${normalized}' مستخدم بالفعل في مشروع آخر`
          : `Project code '${normalized}' is already in use by another project.`
      );
      return;
    }

    if (!customProjectCodes.includes(normalized)) {
      customProjectCodes.push(normalized);
    }

    populateProjectCodeDropdown(normalized, activeEditingProjectCode);
    el.newCodeInput.value = '';
    if (el.inlineAddCodeBox) el.inlineAddCodeBox.style.display = 'none';
    showToast(`${i18n[currentLang].toastCodeAdded}: ${normalized}`, 'success');
  }

  /**
   * Initialize Application
   */
  function init() {
    ensureProjectCodeSelect();
    initLanguage();
    initUsersAndAuth();
    initDepartments();
    loadProjects();
    updateHeaderDate();
    bindEvents();
    applyTranslations();
    render();
    syncWithBackend();
    startAutoSync();
  }

  function formatRelativeTime(timestamp, lang) {
    if (!timestamp) return lang === 'ar' ? 'مؤخراً' : 'Recent';
    const parsed = new Date(String(timestamp).replace(' ', 'T'));
    if (isNaN(parsed.getTime())) return String(timestamp).substring(0, 16);

    const diffSec = Math.floor((Date.now() - parsed.getTime()) / 1000);
    if (diffSec < 60) return lang === 'ar' ? 'الآن' : 'Just now';
    if (diffSec < 3600) {
      const mins = Math.floor(diffSec / 60);
      return lang === 'ar' ? `منذ ${mins} دقيقة` : `${mins}m ago`;
    }
    if (diffSec < 86400) {
      const hrs = Math.floor(diffSec / 3600);
      return lang === 'ar' ? `منذ ${hrs} ساعة` : `${hrs}h ago`;
    }
    return String(timestamp).substring(0, 16);
  }

  function getTodayLocalDateStr() {
    const d = new Date();
    const yyyy = d.getFullYear();
    const mm = String(d.getMonth() + 1).padStart(2, '0');
    const dd = String(d.getDate()).padStart(2, '0');
    return `${yyyy}-${mm}-${dd}`;
  }

  function isProjectOverdue(project) {
    if (!project || !project.dueDate || project.status === 'Completed' || project.status === 'Rejected') return false;
    return String(project.dueDate).substring(0, 10) < getTodayLocalDateStr();
  }

  function canEditProject(project) {
    if (!currentUser || !project) return false;
    if (currentUser.role === 'admin') return true;
    if (typeof project.canEdit === 'boolean') return project.canEdit;

    const uname = (currentUser.username || '').trim().toLowerCase();
    const fullName = (currentUser.fullName || '').trim().toLowerCase();
    const createdBy = (project.createdBy || '').trim().toLowerCase();
    const mgr = (getProjectField(project, 'manager') || '').trim().toLowerCase();

    if (uname && (createdBy === uname || mgr === uname)) return true;
    if (fullName && mgr === fullName) return true;
    return false;
  }

  function canDeleteProject() {
    return !!(currentUser && currentUser.role === 'admin');
  }

  function mapDbProjectToModel(row) {
    const dbId = parseInt(row.id, 10) || 0;
    const resolvedCode = (row.project_code && String(row.project_code).trim())
      ? String(row.project_code).trim()
      : (dbId > 0 ? `FRDY-${String(dbId).padStart(2, '0')}` : '');
    return {
      id: resolvedCode || ('FRDY-' + row.id),
      dbId: dbId,
      code: resolvedCode,
      name_en: row.project_name,
      name_ar: row.project_name,
      department: row.client_department,
      manager_en: row.project_manager,
      manager_ar: row.project_manager,
      status: row.status,
      progress: parseInt(row.progress, 10) || 0,
      dueDate: row.due_date,
      latestUpdates_en: row.latest_updates,
      latestUpdates_ar: row.latest_updates,
      createdBy: row.created_by || '',
      canEdit: typeof row.can_edit === 'boolean' ? row.can_edit : undefined,
      canDelete: typeof row.can_delete === 'boolean' ? row.can_delete : undefined,
      updatedAt_en: formatRelativeTime(row.updated_at, 'en'),
      updatedAt_ar: formatRelativeTime(row.updated_at, 'ar'),
      lastModified: row.updated_at || new Date().toISOString()
    };
  }

  function isAnyModalOpen() {
    return !!document.querySelector('.modal-backdrop.show');
  }

  function startAutoSync() {
    if (typeof TrackerAPI === 'undefined' || !TrackerAPI.isHttpServer) return;

    // Re-sync whenever user returns to this browser tab
    document.addEventListener('visibilitychange', () => {
      if (document.visibilityState === 'visible' && !isAnyModalOpen()) {
        syncWithBackend(true);
      }
    });

    // Periodic background sync every 20 seconds so multi-user edits appear automatically
    setInterval(() => {
      if (document.visibilityState === 'visible' && !isAnyModalOpen()) {
        syncWithBackend(true);
      }
    }, 20000);
  }

  async function syncWithBackend(silent = false) {
    if (typeof TrackerAPI === 'undefined' || !TrackerAPI.isHttpServer) {
      updateDbStatusUI(false, 'LocalStorage Mode');
      return false;
    }

    let dbOnline = false;

    try {
      // 1. Verify session / signed token with PHP backend
      if (!silent) {
        const authRes = await TrackerAPI.checkSession();
        if (authRes.ok && authRes.success && authRes.data) {
          currentUser = authRes.data;
          saveSession();
          updateUserUI();
        } else if (authRes.ok && !authRes.success && !authRes.networkError) {
          // Server is online, user is not signed in yet -> redirect to login page
          currentUser = null;
          saveSession();
          if (typeof TrackerAPI.clearToken === 'function') TrackerAPI.clearToken();
          window.location.replace('login.html');
          return false;
        }
      }

      // 2. Fetch live projects from MySQL (authoritative source of truth for all users)
      const projRes = await TrackerAPI.getProjects();
      if (projRes.ok && projRes.success && projRes.data && Array.isArray(projRes.data.projects)) {
        projects = projRes.data.projects.map(mapDbProjectToModel);
        liveUsedProjectCodes = projects.map(p => p.code).filter(Boolean);
        if (projRes.data.nextProjectCode) {
          nextAutoProjectCode = projRes.data.nextProjectCode;
        }
        saveProjects();
        render();
        dbOnline = true;
        updateDbStatusUI(true, 'MySQL Connected');
      } else {
        updateDbStatusUI(false, 'MySQL Pending');
      }

      // 3. Fetch departments from MySQL
      const deptRes = await TrackerAPI.getDepartments();
      if (deptRes.ok && deptRes.success && Array.isArray(deptRes.data)) {
        const mergedDepts = deptRes.data.map(d => d.name).filter(Boolean);
        // Also ensure any department currently used on a project is present
        projects.forEach(p => {
          if (p.department && !mergedDepts.some(d => d.toLowerCase() === p.department.toLowerCase())) {
            mergedDepts.push(p.department);
          }
        });
        if (mergedDepts.length > 0) {
          departmentsList = mergedDepts;
          saveDepartments();
          const currentSelected = el.clientDepartmentSelect ? el.clientDepartmentSelect.value : null;
          updateDepartmentsDropdown(currentSelected || null);
        }
      }

      // 4. Fetch users from MySQL if Admin
      if (currentUser && currentUser.role === 'admin') {
        const usersRes = await TrackerAPI.getUsers();
        if (usersRes.ok && usersRes.success && Array.isArray(usersRes.data) && usersRes.data.length > 0) {
          usersList = usersRes.data.map(u => ({
            id: u.id,
            username: u.username,
            fullName: u.full_name,
            email: u.email || '',
            role: u.role,
            status: u.status || 'active',
            createdAt: u.created_at
          }));
          saveUsers();
          if (el.userManagementModal && el.userManagementModal.classList.contains('show')) {
            renderUsersTable();
          }
        }
      }

      return dbOnline;
    } catch (err) {
      console.warn('Backend sync fallback to LocalStorage:', err);
      updateDbStatusUI(false, 'Offline Mode');
      return false;
    }
  }

  function updateDbStatusUI(isConnected, text) {
    const badge = document.getElementById('headerDbBadge');
    const dot = document.getElementById('headerDbDot');
    const label = document.getElementById('headerDbText');
    if (!badge || !dot || !label) return;

    badge.style.display = 'inline-flex';
    if (isConnected) {
      dot.style.background = '#10b981';
      label.textContent = currentLang === 'ar' ? 'قاعدة بيانات MySQL متصلة' : text || 'MySQL Connected';
    } else {
      dot.style.background = '#f59e0b';
      label.textContent = currentLang === 'ar' ? 'وضع محلي (تخزين المتصفح)' : text || 'LocalStorage Mode';
    }
  }

  /**
   * Language Configuration
   */
  function initLanguage() {
    const saved = localStorage.getItem(LANG_STORAGE_KEY);
    if (saved === 'ar' || saved === 'en') {
      currentLang = saved;
    } else {
      const browserLang = (navigator.language || '').toLowerCase();
      currentLang = browserLang.startsWith('ar') ? 'ar' : 'en';
    }
    setLanguage(currentLang, false);
  }

  function setLanguage(lang, reRender = true) {
    currentLang = lang;
    localStorage.setItem(LANG_STORAGE_KEY, lang);

    if (el.htmlRoot) {
      el.htmlRoot.setAttribute('lang', lang);
      el.htmlRoot.setAttribute('dir', lang === 'ar' ? 'rtl' : 'ltr');
    }

    if (el.langText) {
      el.langText.textContent = i18n[lang].langToggleText;
    }

    applyTranslations();
    updateHeaderDate();
    updateDepartmentsDropdown();
    if (el.projectModal && el.projectModal.classList.contains('show') && el.projectCode) {
      const currentSelectedCode = el.projectCode.value || 'AUTO';
      populateProjectCodeDropdown(currentSelectedCode, activeEditingProjectCode);
      if (el.projectCodeHint) {
        el.projectCodeHint.textContent = el.editProjectId.value
          ? i18n[lang].hintProjectCodeEdit
          : i18n[lang].hintProjectCodeSelect;
      }
    }

    if (reRender) {
      render();
    }
  }

  function applyTranslations() {
    const t = i18n[currentLang];

    // Static Elements with data-i18n
    document.querySelectorAll('[data-i18n]').forEach(elem => {
      const key = elem.getAttribute('data-i18n');
      if (t[key]) {
        elem.textContent = t[key];
      }
    });

    // Placeholders
    if (el.searchInput) el.searchInput.placeholder = t.searchPlaceholder;
    if (el.projectName) el.projectName.placeholder = t.phProjectName;
    if (el.projectManager) el.projectManager.placeholder = t.phManager;
    if (el.latestUpdates) el.latestUpdates.placeholder = t.phUpdates;
    if (el.inlineUpdateText) el.inlineUpdateText.placeholder = t.phInlineUpdate;
    if (el.newDeptInput) el.newDeptInput.placeholder = currentLang === 'ar' ? 'اكتب اسم القسم الجديد...' : 'Type new department name...';
    if (el.newCodeInput) el.newCodeInput.placeholder = t.phCustomCode;

    updateUserUI();
  }

  /**
   * Initialize Users & Auth System
   */
  function initUsersAndAuth() {
    try {
      const storedUsers = localStorage.getItem(USERS_STORAGE_KEY);
      if (storedUsers) {
        usersList = JSON.parse(storedUsers);
      } else {
        usersList = JSON.parse(JSON.stringify(DEFAULT_USERS));
        saveUsers();
      }
    } catch (e) {
      usersList = JSON.parse(JSON.stringify(DEFAULT_USERS));
    }

    // Load cached active session (verified against server on init)
    try {
      const session = localStorage.getItem(SESSION_STORAGE_KEY);
      if (session) {
        currentUser = JSON.parse(session);
        // Sync with usersList in case updated
        const match = usersList.find(u => u.username === currentUser.username);
        if (match) {
          currentUser = {
            id: match.id,
            username: match.username,
            fullName: match.fullName,
            role: match.role
          };
        }
      } else if (typeof TrackerAPI === 'undefined' || !TrackerAPI.isHttpServer) {
        // Offline file:// preview mode only: default to local admin
        const defaultAdmin = usersList[0];
        currentUser = {
          id: defaultAdmin.id,
          username: defaultAdmin.username,
          fullName: defaultAdmin.fullName,
          role: defaultAdmin.role
        };
        saveSession();
      } else {
        // Live HTTP/HTTPS server: wait for real PHP session / token check
        currentUser = null;
      }
    } catch (e) {
      currentUser = usersList[0];
    }

    updateUserUI();
  }

  function saveUsers() {
    try {
      localStorage.setItem(USERS_STORAGE_KEY, JSON.stringify(usersList));
    } catch (e) {
      console.error('Error saving users:', e);
    }
  }

  function saveSession() {
    try {
      if (currentUser) {
        localStorage.setItem(SESSION_STORAGE_KEY, JSON.stringify(currentUser));
      } else {
        localStorage.removeItem(SESSION_STORAGE_KEY);
      }
    } catch (e) {
      console.error('Error saving session:', e);
    }
  }

  function updateUserUI() {
    if (!currentUser) {
      if (el.userNameLabel) el.userNameLabel.textContent = currentLang === 'ar' ? 'دخول' : 'Sign In';
      if (el.userRoleBadge) el.userRoleBadge.textContent = 'Guest';
      if (el.userMiniAvatar) el.userMiniAvatar.textContent = '?';
      if (el.btnOpenUserManagement) el.btnOpenUserManagement.style.display = 'none';
      if (el.btnOpenChangePassword) el.btnOpenChangePassword.style.display = 'none';
      return;
    }

    const initial = currentUser.fullName ? currentUser.fullName.charAt(0).toUpperCase() : 'U';
    if (el.userMiniAvatar) el.userMiniAvatar.textContent = initial;
    if (el.userNameLabel) el.userNameLabel.textContent = currentUser.username;

    const roleName = currentUser.role === 'admin'
      ? (currentLang === 'ar' ? 'مسؤول' : 'Admin')
      : (currentLang === 'ar' ? 'مستخدم' : 'User');

    if (el.userRoleBadge) el.userRoleBadge.textContent = roleName;
    if (el.dropdownUserFullName) el.dropdownUserFullName.textContent = currentUser.fullName;
    if (el.dropdownUserRole) el.dropdownUserRole.textContent = currentUser.role === 'admin'
      ? (currentLang === 'ar' ? 'مسؤول النظام (تحكم كامل)' : 'System Administrator')
      : (currentLang === 'ar' ? 'مستخدم عادي' : 'Standard User');

    // Only Admin can view User Management and Download Backups
    if (el.btnOpenUserManagement) {
      el.btnOpenUserManagement.style.display = currentUser.role === 'admin' ? 'flex' : 'none';
    }
    if (el.btnDownloadBackup) {
      el.btnDownloadBackup.style.display = currentUser.role === 'admin' ? 'flex' : 'none';
    }
    if (el.btnOpenChangePassword) {
      el.btnOpenChangePassword.style.display = 'flex';
    }
  }

  /**
   * Initialize Client / Department Management
   */
  function initDepartments() {
    try {
      const stored = localStorage.getItem(DEPTS_STORAGE_KEY);
      if (stored) {
        departmentsList = JSON.parse(stored);
      } else {
        departmentsList = [...DEFAULT_DEPARTMENTS];
        saveDepartments();
      }
    } catch (e) {
      departmentsList = [...DEFAULT_DEPARTMENTS];
    }
    updateDepartmentsDropdown();
  }

  function saveDepartments() {
    try {
      localStorage.setItem(DEPTS_STORAGE_KEY, JSON.stringify(departmentsList));
    } catch (e) {
      console.error('Error saving departments:', e);
    }
  }

  function updateDepartmentsDropdown(selectedDept = null) {
    if (!el.clientDepartmentSelect) return;
    el.clientDepartmentSelect.innerHTML = '';

    const defaultOption = document.createElement('option');
    defaultOption.value = '';
    defaultOption.textContent = currentLang === 'ar' ? '-- اختر القسم أو العميل --' : '-- Select Client / Department --';
    defaultOption.disabled = true;
    if (!selectedDept) defaultOption.selected = true;
    el.clientDepartmentSelect.appendChild(defaultOption);

    departmentsList.forEach(dept => {
      const opt = document.createElement('option');
      opt.value = dept;
      opt.textContent = dept;
      if (selectedDept && selectedDept.toLowerCase() === dept.toLowerCase()) {
        opt.selected = true;
      }
      el.clientDepartmentSelect.appendChild(opt);
    });
  }

  /**
   * Helper to get localized field from project
   */
  function getProjectField(project, field) {
    if (field === 'department') {
      return project.department || '';
    }
    if (currentLang === 'ar') {
      return project[`${field}_ar`] || project[`${field}_en`] || project[field] || '';
    }
    return project[`${field}_en`] || project[`${field}_ar`] || project[field] || '';
  }

  /**
   * Localized Status Label
   */
  function getLocalizedStatus(status) {
    if (currentLang === 'ar') {
      if (status === 'In Progress') return 'قيد التنفيذ';
      if (status === 'Delayed / Urgent') return 'متأخر / عاجل';
      if (status === 'Completed') return 'مكتمل';
      if (status === 'Rejected') return 'مرفوض';
    }
    return status;
  }

  /**
   * Load data from LocalStorage or seed defaults
   */
  function loadProjects() {
    try {
      const stored = localStorage.getItem(STORAGE_KEY);
      if (stored) {
        projects = JSON.parse(stored);
      } else {
        projects = JSON.parse(JSON.stringify(DEFAULT_SAMPLE_PROJECTS));
        saveProjects();
      }
    } catch (err) {
      console.error('Error loading projects:', err);
      projects = JSON.parse(JSON.stringify(DEFAULT_SAMPLE_PROJECTS));
    }
  }

  function saveProjects() {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(projects));
      updateLastSync();
    } catch (err) {
      console.error('Failed to save to storage:', err);
      showToast(i18n[currentLang].toastStorageError, 'error');
    }
  }

  function updateHeaderDate() {
    const now = new Date();
    const locale = currentLang === 'ar' ? 'ar-SA' : 'en-US';
    const options = { weekday: 'short', month: 'short', day: 'numeric', year: 'numeric' };
    const dateStr = now.toLocaleDateString(locale, options);
    if (el.dateText) el.dateText.textContent = dateStr;
    if (el.printDateStamp) el.printDateStamp.textContent = `${dateStr} ${now.toLocaleTimeString(locale)}`;
  }

  function updateLastSync() {
    if (el.lastSyncTime) {
      const now = new Date();
      const locale = currentLang === 'ar' ? 'ar-SA' : 'en-US';
      const label = i18n[currentLang].updatedPrefix;
      el.lastSyncTime.textContent = `${label}: ${now.toLocaleDateString(locale, { month: 'short', day: 'numeric', year: 'numeric' })}`;
    }
  }

  /**
   * Bind DOM Event Listeners
   */
  function bindEvents() {
    // Language Switcher Toggle
    if (el.btnLangToggle) {
      el.btnLangToggle.addEventListener('click', () => {
        const nextLang = currentLang === 'en' ? 'ar' : 'en';
        setLanguage(nextLang, true);
        showToast(nextLang === 'ar' ? 'تم تحويل اللغة إلى العربية' : 'Switched to English', 'info');
      });
    }

    // User Profile Dropdown Toggle
    if (el.btnUserMenu) {
      el.btnUserMenu.addEventListener('click', (e) => {
        e.stopPropagation();
        if (!currentUser) {
          openLoginModal();
          return;
        }
        const isOpen = el.userDropdownMenu.style.display === 'block';
        el.userDropdownMenu.style.display = isOpen ? 'none' : 'block';
      });
    }

    // Close user dropdown when clicking outside
    document.addEventListener('click', (e) => {
      if (el.userDropdownMenu && !e.target.closest('#userSessionWrap')) {
        el.userDropdownMenu.style.display = 'none';
      }
    });

    // Logout
    if (el.btnLogout) {
      el.btnLogout.addEventListener('click', async () => {
        if (typeof TrackerAPI !== 'undefined' && TrackerAPI.isHttpServer) {
          try { await TrackerAPI.logout(); } catch (e) {}
        }
        currentUser = null;
        saveSession();
        updateUserUI();
        el.userDropdownMenu.style.display = 'none';
        showToast(currentLang === 'ar' ? 'تم تسجيل الخروج بنجاح... جاري التحويل' : 'Signed out successfully... Redirecting to login', 'info');
        setTimeout(() => {
          window.location.href = 'login.html';
        }, 400);
      });
    }

    // Open User Management Modal (Admin)
    if (el.btnOpenUserManagement) {
      el.btnOpenUserManagement.addEventListener('click', () => {
        el.userDropdownMenu.style.display = 'none';
        openUserManagementModal();
      });
    }

    // Download Database Backup (Admin Only)
    if (el.btnDownloadBackup) {
      el.btnDownloadBackup.addEventListener('click', async () => {
        el.userDropdownMenu.style.display = 'none';
        if (!currentUser || currentUser.role !== 'admin') {
          showToast(currentLang === 'ar' ? 'صلاحية المسؤول مطلوبة' : 'Administrator privilege required', 'error');
          return;
        }
        showToast(currentLang === 'ar' ? 'جاري تجهيز النسخة الاحتياطية...' : 'Generating SQL database backup...', 'info');
        const res = await TrackerAPI.downloadBackup();
        if (res && res.success) {
          showToast(currentLang === 'ar' ? `تم تحميل النسخة الاحتياطية: ${res.filename}` : `Backup downloaded: ${res.filename}`, 'success');
        } else {
          showToast((res && res.message) || 'Backup failed', 'error');
        }
      });
    }

    // Open Change Password Modal
    if (el.btnOpenChangePassword) {
      el.btnOpenChangePassword.addEventListener('click', () => {
        el.userDropdownMenu.style.display = 'none';
        openChangePasswordModal();
      });
    }

    // Login Modal Events
    if (el.btnCloseLoginModal) el.btnCloseLoginModal.addEventListener('click', closeLoginModal);
    if (el.loginForm) el.loginForm.addEventListener('submit', handleLoginSubmit);

    // Change Password Form
    if (el.btnCloseChangePassModal) el.btnCloseChangePassModal.addEventListener('click', closeChangePasswordModal);
    if (el.btnCancelChangePass) el.btnCancelChangePass.addEventListener('click', closeChangePasswordModal);
    if (el.changePasswordForm) el.changePasswordForm.addEventListener('submit', handleChangePasswordSubmit);

    // User Management Modal Events
    if (el.btnCloseUserMgmtModal) el.btnCloseUserMgmtModal.addEventListener('click', closeUserManagementModal);
    if (el.btnCloseUserMgmtBottom) el.btnCloseUserMgmtBottom.addEventListener('click', closeUserManagementModal);
    if (el.btnToggleAddUserForm) {
      el.btnToggleAddUserForm.addEventListener('click', () => {
        const isHidden = el.addUserCard.style.display === 'none';
        el.addUserCard.style.display = isHidden ? 'block' : 'none';
        if (isHidden) el.newUsername.focus();
      });
    }
    if (el.btnCancelAddUser) {
      el.btnCancelAddUser.addEventListener('click', () => {
        el.addUserCard.style.display = 'none';
      });
    }
    if (el.addUserForm) el.addUserForm.addEventListener('submit', handleAddUserSubmit);

    // Edit User Modal Events
    if (el.btnCloseEditUserModal) el.btnCloseEditUserModal.addEventListener('click', closeEditUserModal);
    if (el.btnCancelEditUser) el.btnCancelEditUser.addEventListener('click', closeEditUserModal);
    if (el.editUserForm) el.editUserForm.addEventListener('submit', handleEditUserSubmit);
    if (el.btnToggleEditUserPass && el.editUserPassword) {
      el.btnToggleEditUserPass.addEventListener('click', () => {
        const isPassword = el.editUserPassword.type === 'password';
        el.editUserPassword.type = isPassword ? 'text' : 'password';
        el.btnToggleEditUserPass.textContent = isPassword ? '🙈' : '👁';
      });
    }

    // View User Modal Events
    if (el.btnCloseViewUserModal) el.btnCloseViewUserModal.addEventListener('click', closeViewUserModal);
    if (el.btnCloseViewUserBottom) el.btnCloseViewUserBottom.addEventListener('click', closeViewUserModal);
    if (el.btnEditFromView) {
      el.btnEditFromView.addEventListener('click', () => {
        if (currentViewedUser) openEditUserModal(currentViewedUser);
      });
    }

    // Custom Project Code Quick Add Events
    if (el.btnToggleAddCode) {
      el.btnToggleAddCode.addEventListener('click', () => {
        if (!el.inlineAddCodeBox) return;
        const isHidden = el.inlineAddCodeBox.style.display === 'none';
        el.inlineAddCodeBox.style.display = isHidden ? 'flex' : 'none';
        if (isHidden && el.newCodeInput) {
          el.newCodeInput.value = '';
          el.newCodeInput.focus();
        }
      });
    }
    if (el.btnCancelAddCode) {
      el.btnCancelAddCode.addEventListener('click', () => {
        if (el.inlineAddCodeBox) el.inlineAddCodeBox.style.display = 'none';
        showFieldError('errProjectCode', '');
      });
    }
    if (el.btnConfirmAddCode) {
      el.btnConfirmAddCode.addEventListener('click', handleAddCustomProjectCode);
    }
    if (el.newCodeInput) {
      el.newCodeInput.addEventListener('keydown', (e) => {
        if (e.key === 'Enter') {
          e.preventDefault();
          handleAddCustomProjectCode();
        }
      });
    }

    // Department Quick Add Events
    if (el.btnToggleAddDept) {
      el.btnToggleAddDept.addEventListener('click', () => {
        const isHidden = el.inlineAddDeptBox.style.display === 'none';
        el.inlineAddDeptBox.style.display = isHidden ? 'flex' : 'none';
        if (isHidden) {
          el.newDeptInput.value = '';
          el.newDeptInput.focus();
        }
      });
    }
    if (el.btnCancelAddDept) {
      el.btnCancelAddDept.addEventListener('click', () => {
        el.inlineAddDeptBox.style.display = 'none';
      });
    }
    if (el.btnConfirmAddDept) {
      el.btnConfirmAddDept.addEventListener('click', handleAddNewDepartment);
    }
    if (el.newDeptInput) {
      el.newDeptInput.addEventListener('keydown', (e) => {
        if (e.key === 'Enter') {
          e.preventDefault();
          handleAddNewDepartment();
        }
      });
    }

    // Open New Project Modal
    if (el.btnOpenNewModal) el.btnOpenNewModal.addEventListener('click', openAddModal);
    if (el.fabNewProject) el.fabNewProject.addEventListener('click', openAddModal);
    if (el.btnEmptyCreate) el.btnEmptyCreate.addEventListener('click', openAddModal);

    // Modal Close buttons
    if (el.btnCloseModal) el.btnCloseModal.addEventListener('click', closeProjectModal);
    if (el.btnCancelModal) el.btnCancelModal.addEventListener('click', closeProjectModal);
    if (el.projectModal) {
      el.projectModal.addEventListener('click', (e) => {
        if (e.target === el.projectModal) closeProjectModal();
      });
    }

    // Modal Form Submit
    if (el.projectForm) el.projectForm.addEventListener('submit', handleProjectFormSubmit);

    // Progress Range Live Badge Update
    if (el.progressRange) {
      el.progressRange.addEventListener('input', (e) => {
        const val = e.target.value;
        if (el.progressValBadge) el.progressValBadge.textContent = `${val}%`;
      });
    }

    // Status change auto-adjust progress
    if (el.projectStatus) {
      el.projectStatus.addEventListener('change', (e) => {
        if (e.target.value === 'Completed' && parseInt(el.progressRange.value, 10) < 100) {
          el.progressRange.value = 100;
          if (el.progressValBadge) el.progressValBadge.textContent = '100%';
        }
      });
    }

    // Search Input
    if (el.searchInput) {
      el.searchInput.addEventListener('input', (e) => {
        searchQuery = e.target.value.trim().toLowerCase();
        if (el.btnClearSearch) {
          el.btnClearSearch.style.display = searchQuery ? 'block' : 'none';
        }
        render();
      });
    }

    if (el.btnClearSearch) {
      el.btnClearSearch.addEventListener('click', () => {
        el.searchInput.value = '';
        searchQuery = '';
        el.btnClearSearch.style.display = 'none';
        el.searchInput.focus();
        render();
      });
    }

    // Filter Buttons
    el.filterButtons.forEach(btn => {
      btn.addEventListener('click', () => {
        el.filterButtons.forEach(b => b.classList.remove('active'));
        btn.classList.add('active');
        currentFilter = btn.getAttribute('data-filter');
        render();
      });
    });

    // Column Sorting
    el.sortHeaders.forEach(th => {
      th.addEventListener('click', () => {
        const field = th.getAttribute('data-sort');
        if (!field) return;

        if (sortColumn === field) {
          sortDirection = sortDirection === 'asc' ? 'desc' : 'asc';
        } else {
          sortColumn = field;
          sortDirection = 'asc';
        }

        // Update Sort Indicator Icons
        el.sortHeaders.forEach(header => {
          const icon = header.querySelector('.sort-icon');
          if (icon) {
            if (header === th) {
              icon.textContent = sortDirection === 'asc' ? '▲' : '▼';
            } else {
              icon.textContent = '⇅';
            }
          }
        });

        render();
      });
    });

    // Print / PDF
    if (el.btnPrint) {
      el.btnPrint.addEventListener('click', () => {
        window.print();
      });
    }

    // Export CSV
    if (el.btnExportCSV) {
      el.btnExportCSV.addEventListener('click', exportToCSV);
    }

    // Inline Update Modal Events
    if (el.btnCloseInlineModal) el.btnCloseInlineModal.addEventListener('click', closeInlineModal);
    if (el.btnCancelInline) el.btnCancelInline.addEventListener('click', closeInlineModal);
    if (el.inlineEditForm) el.inlineEditForm.addEventListener('submit', handleInlineFormSubmit);

    // Delete Confirmation Modal Events
    if (el.btnCloseDeleteModal) el.btnCloseDeleteModal.addEventListener('click', closeDeleteModal);
    if (el.btnCancelDelete) el.btnCancelDelete.addEventListener('click', closeDeleteModal);
    if (el.btnConfirmDelete) el.btnConfirmDelete.addEventListener('click', confirmDeleteProject);

    // Keyboard Shortcuts (Esc to close open modals)
    document.addEventListener('keydown', (e) => {
      if (e.key === 'Escape') {
        closeProjectModal();
        closeInlineModal();
        closeDeleteModal();
        closeLoginModal();
        closeChangePasswordModal();
        closeUserManagementModal();
      }
    });
  }

  /**
   * Handle Dynamic Addition of Client / Department
   */
  async function handleAddNewDepartment() {
    const val = el.newDeptInput.value.trim();
    if (!val) return;

    // If PHP / MySQL backend is active, persist to MySQL first
    if (typeof TrackerAPI !== 'undefined' && TrackerAPI.isHttpServer) {
      try {
        const res = await TrackerAPI.addDepartment(val);
        if (res.success) {
          if (!departmentsList.some(d => d.toLowerCase() === val.toLowerCase())) {
            departmentsList.push(val);
            saveDepartments();
          }
          updateDepartmentsDropdown(val);
          el.newDeptInput.value = '';
          el.inlineAddDeptBox.style.display = 'none';
          showToast(`${i18n[currentLang].toastDeptAdded}: ${val}`, 'success');
          return;
        } else if (res.status === 409) {
          // Already exists in DB — ensure it's in the dropdown and select it
          if (!departmentsList.some(d => d.toLowerCase() === val.toLowerCase())) {
            departmentsList.push(val);
            saveDepartments();
          }
          updateDepartmentsDropdown(val);
          el.newDeptInput.value = '';
          el.inlineAddDeptBox.style.display = 'none';
          showToast(i18n[currentLang].toastDeptExists, 'info');
          return;
        } else if (!res.networkError) {
          showToast(res.message || 'Failed to save department', 'error');
          return;
        }
      } catch (e) {
        console.warn('API addDept fallback to local:', e);
      }
    }

    // LocalStorage fallback (offline mode)
    const exists = departmentsList.some(d => d.toLowerCase() === val.toLowerCase());
    if (exists) {
      showToast(i18n[currentLang].toastDeptExists, 'error');
      updateDepartmentsDropdown(val);
      el.inlineAddDeptBox.style.display = 'none';
      return;
    }

    departmentsList.push(val);
    saveDepartments();
    updateDepartmentsDropdown(val);
    el.newDeptInput.value = '';
    el.inlineAddDeptBox.style.display = 'none';
    showToast(`${i18n[currentLang].toastDeptAdded}: ${val}`, 'success');
  }

  /**
   * Authentication Handlers
   */
  function openLoginModal() {
    el.loginUsername.value = '';
    el.loginPassword.value = '';
    el.loginErrorAlert.style.display = 'none';
    el.loginModal.classList.add('show');
    el.loginUsername.focus();
  }

  function closeLoginModal() {
    el.loginModal.classList.remove('show');
  }

  async function handleLoginSubmit(e) {
    e.preventDefault();
    const username = el.loginUsername.value.trim();
    const password = el.loginPassword.value;

    if (!username || !password) {
      el.loginErrorAlert.textContent = i18n[currentLang].toastLoginError;
      el.loginErrorAlert.style.display = 'block';
      return;
    }

    if (typeof TrackerAPI !== 'undefined' && TrackerAPI.isHttpServer) {
      try {
        const res = await TrackerAPI.login(username, password);
        if (res.success && res.data) {
          currentUser = {
            id: res.data.id,
            username: res.data.username,
            fullName: res.data.fullName,
            role: res.data.role
          };
          saveSession();
          updateUserUI();
          closeLoginModal();
          showToast(`${i18n[currentLang].toastLoginSuccess}, ${currentUser.fullName}!`, 'success');
          syncWithBackend();
          return;
        } else if (!res.networkError) {
          el.loginErrorAlert.textContent = res.message || i18n[currentLang].toastLoginError;
          el.loginErrorAlert.style.display = 'block';
          return;
        }
      } catch (err) {
        console.warn('API login fallback:', err);
      }
    }

    const matchedUser = usersList.find(u => u.username.toLowerCase() === username.toLowerCase() && u.password === password);

    if (matchedUser) {
      currentUser = {
        id: matchedUser.id,
        username: matchedUser.username,
        fullName: matchedUser.fullName,
        role: matchedUser.role
      };
      saveSession();
      updateUserUI();
      closeLoginModal();
      showToast(`${i18n[currentLang].toastLoginSuccess}, ${currentUser.fullName}!`, 'success');
    } else {
      el.loginErrorAlert.textContent = i18n[currentLang].toastLoginError;
      el.loginErrorAlert.style.display = 'block';
    }
  }

  /**
   * Change Password / Profile Handlers
   */
  function openChangePasswordModal() {
    if (!currentUser) return;
    clearErrors();

    const userRecord = usersList.find(u => u.username === currentUser.username);
    el.profileUsername.value = currentUser.username;
    el.profileFullName.value = currentUser.fullName;
    el.currentPassword.value = '';
    el.newPassword.value = '';
    el.confirmNewPassword.value = '';

    el.changePasswordModal.classList.add('show');
    el.currentPassword.focus();
  }

  function closeChangePasswordModal() {
    el.changePasswordModal.classList.remove('show');
  }

  async function handleChangePasswordSubmit(e) {
    e.preventDefault();
    clearErrors();

    const newUsername = el.profileUsername.value.trim();
    const newFullName = el.profileFullName.value.trim();
    const currentPass = el.currentPassword.value;
    const newPass = el.newPassword.value;
    const confirmPass = el.confirmNewPassword.value;

    if (!currentPass) {
      showFieldError('errCurrentPassword', currentLang === 'ar' ? 'كلمة المرور الحالية مطلوبة' : 'Current password is required');
      return;
    }

    if (newPass.length < 8) {
      showFieldError('errNewPassword', currentLang === 'ar' ? 'يجب أن لا تقل كلمة المرور عن 8 خانات' : 'Password must be at least 8 characters');
      return;
    }

    if (newPass !== confirmPass) {
      showFieldError('errConfirmNewPassword', currentLang === 'ar' ? 'كلمات المرور غير متطابقة' : 'Passwords do not match');
      return;
    }

    // If HTTP / PHP backend available, submit directly to API
    if (typeof TrackerAPI !== 'undefined' && TrackerAPI.isHttpServer) {
      try {
        const res = await TrackerAPI.changePassword(currentPass, newPass, newUsername, newFullName, currentUser.username);
        if (!res.success) {
          if (res.message && (res.message.includes('password') || res.message.includes('Password') || res.message.includes('مرور'))) {
            showFieldError('errCurrentPassword', res.message);
          } else {
            showFieldError('errProfileUsername', res.message || 'Update failed');
          }
          return;
        }

        // Successfully updated on MySQL backend
        const oldUname = currentUser.username;
        currentUser.username = newUsername;
        currentUser.fullName = newFullName;
        saveSession();
        updateUserUI();

        // Update local usersList cache
        const userIdx = usersList.findIndex(u => u.username === oldUname || u.username === newUsername);
        if (userIdx !== -1) {
          usersList[userIdx].username = newUsername;
          usersList[userIdx].fullName = newFullName;
          usersList[userIdx].password = newPass;
          saveUsers();
        }

        closeChangePasswordModal();
        showToast(currentLang === 'ar' ? 'تم تحديث كلمة المرور وبيانات الدخول بنجاح! كلمة المرور القديمة أصبحت ملغاة.' : 'Password updated successfully! Old password is now disabled.', 'success');
        return;
      } catch (err) {
        console.warn('API password change fallback to local:', err);
      }
    }

    // LocalStorage fallback for offline mode
    const userIdx = usersList.findIndex(u => u.username === currentUser.username);
    if (userIdx !== -1 && usersList[userIdx].password && usersList[userIdx].password !== currentPass) {
      showFieldError('errCurrentPassword', currentLang === 'ar' ? 'كلمة المرور الحالية غير صحيحة' : 'Current password incorrect');
      return;
    }

    if (userIdx !== -1) {
      usersList[userIdx].username = newUsername;
      usersList[userIdx].fullName = newFullName;
      usersList[userIdx].password = newPass;
      saveUsers();
    }

    currentUser.username = newUsername;
    currentUser.fullName = newFullName;
    saveSession();
    updateUserUI();

    closeChangePasswordModal();
    showToast(i18n[currentLang].toastPasswordChanged, 'success');
  }

  /**
   * User Management Modal Handlers (Admin)
   */
  function openUserManagementModal() {
    if (!currentUser || currentUser.role !== 'admin') {
      showToast('Admin privilege required', 'error');
      return;
    }
    el.addUserCard.style.display = 'none';
    renderUsersTable();
    el.userManagementModal.classList.add('show');

    // Always pull fresh users list from MySQL
    if (typeof TrackerAPI !== 'undefined' && TrackerAPI.isHttpServer) {
      TrackerAPI.getUsers().then(res => {
        if (res && res.ok && res.success && Array.isArray(res.data)) {
          usersList = res.data.map(u => ({
            id: u.id,
            username: u.username,
            fullName: u.full_name,
            email: u.email || '',
            role: u.role,
            status: u.status || 'active',
            createdAt: u.created_at
          }));
          saveUsers();
          renderUsersTable();
        }
      }).catch(() => {});
    }
  }

  function closeUserManagementModal() {
    el.userManagementModal.classList.remove('show');
  }

  function renderUsersTable() {
    if (!el.usersTableBody) return;
    el.usersTableBody.innerHTML = '';

    usersList.forEach(u => {
      const tr = document.createElement('tr');
      const isSelf = currentUser && (u.username.toLowerCase() === currentUser.username.toLowerCase());
      const roleBadgeClass = u.role === 'admin' ? 'role-admin' : 'role-user';
      const roleLabel = u.role === 'admin' ? (currentLang === 'ar' ? 'مسؤول' : 'Admin') : (currentLang === 'ar' ? 'مستخدم' : 'User');

      tr.innerHTML = `
        <td>
          <strong>${escapeHTML(u.fullName || u.username)}</strong><br>
          <small class="text-muted">@${escapeHTML(u.username)}</small>
        </td>
        <td>
          <span class="role-badge ${roleBadgeClass}">${escapeHTML(roleLabel)}</span>
        </td>
        <td class="text-muted text-sm">${escapeHTML(u.createdAt || '2026-11-20')}</td>
        <td class="text-center">
          <div style="display: inline-flex; align-items: center; justify-content: center; gap: 4px;">
            <!-- View User Button -->
            <button type="button" class="btn-action-icon btn-action-view" data-view-user="${escapeHTML(u.username)}" title="${currentLang === 'ar' ? 'عرض تفاصيل المستخدم' : 'View User Details'}">
              <svg viewBox="0 0 24 24" width="15" height="15" fill="none" stroke="currentColor" stroke-width="2">
                <path d="M1 12s4-8 11-8 11 8 11 8-4 8-11 8-11-8-11-8z"></path>
                <circle cx="12" cy="12" r="3"></circle>
              </svg>
            </button>
            <!-- Edit User & Password Button -->
            <button type="button" class="btn-action-icon btn-action-edit" data-edit-user="${escapeHTML(u.username)}" title="${currentLang === 'ar' ? 'تعديل المستخدم وكلمة المرور' : 'Edit User & Password'}">
              <svg viewBox="0 0 24 24" width="15" height="15" fill="none" stroke="currentColor" stroke-width="2">
                <path d="M11 4H4a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2v-7"></path>
                <path d="M18.5 2.5a2.121 2.121 0 0 1 3 3L12 15l-4 1 1-4 9.5-9.5z"></path>
              </svg>
            </button>
            <!-- Delete User Button -->
            ${(isSelf || u.username.toLowerCase() === 'ibraheem01') ? '' : `
              <button type="button" class="btn-action-icon btn-action-delete" data-del-user="${escapeHTML(u.username)}" title="${currentLang === 'ar' ? 'حذف المستخدم' : 'Delete User'}">
                <svg viewBox="0 0 24 24" width="15" height="15" fill="none" stroke="currentColor" stroke-width="2">
                  <polyline points="3 6 5 6 21 6"></polyline>
                  <path d="M19 6v14a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V6m3 0V4a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2"></path>
                </svg>
              </button>
            `}
          </div>
        </td>
      `;

      // Event handlers: View, Edit, Delete
      const btnView = tr.querySelector('[data-view-user]');
      if (btnView) {
        btnView.addEventListener('click', () => openViewUserModal(u));
      }

      const btnEdit = tr.querySelector('[data-edit-user]');
      if (btnEdit) {
        btnEdit.addEventListener('click', () => openEditUserModal(u));
      }

      const btnDel = tr.querySelector('[data-del-user]');
      if (btnDel) {
        btnDel.addEventListener('click', () => {
          if (confirm(`${currentLang === 'ar' ? 'هل أنت متأكد من حذف المستخدم' : 'Are you sure you want to delete user'} "${u.username}"?`)) {
            if (typeof TrackerAPI !== 'undefined' && TrackerAPI.isHttpServer) {
              TrackerAPI.deleteUser({ id: u.id, username: u.username }).catch(e => console.warn('API deleteUser err:', e));
            }
            usersList = usersList.filter(item => item.username.toLowerCase() !== u.username.toLowerCase());
            saveUsers();
            renderUsersTable();
            showToast(i18n[currentLang].toastUserDeleted, 'info');
          }
        });
      }

      el.usersTableBody.appendChild(tr);
    });
  }

  function openViewUserModal(user) {
    if (!user) return;
    currentViewedUser = user;

    const initial = (user.fullName || user.username || 'U').charAt(0).toUpperCase();
    if (el.viewUserAvatar) el.viewUserAvatar.textContent = initial;
    if (el.viewUserFullName) el.viewUserFullName.textContent = user.fullName || user.username;
    if (el.viewUserUsername) el.viewUserUsername.textContent = `@${user.username}`;
    if (el.viewUserEmail) el.viewUserEmail.textContent = user.email || `${user.username}@franchiseready.sa`;

    const isAdmin = user.role === 'admin';
    if (el.viewUserRoleBadge) {
      el.viewUserRoleBadge.className = `role-badge ${isAdmin ? 'role-admin' : 'role-user'}`;
      el.viewUserRoleBadge.textContent = isAdmin
        ? (currentLang === 'ar' ? 'مسؤول (تحكم كامل)' : 'Admin (Full Control)')
        : (currentLang === 'ar' ? 'مستخدم عادي' : 'Standard User');
    }

    if (el.viewUserStatus) {
      el.viewUserStatus.textContent = user.status === 'inactive' ? (currentLang === 'ar' ? 'غير نشط' : 'Inactive') : (currentLang === 'ar' ? 'نشط' : 'Active');
      el.viewUserStatus.style.color = user.status === 'inactive' ? '#ef4444' : '#10b981';
    }

    if (el.viewUserCreated) {
      el.viewUserCreated.textContent = user.createdAt || '2026-11-20';
    }

    if (el.viewUserModal) el.viewUserModal.classList.add('show');
  }

  function closeViewUserModal() {
    if (el.viewUserModal) el.viewUserModal.classList.remove('show');
  }

  function openEditUserModal(user) {
    if (!user) return;
    closeViewUserModal();
    clearErrors();

    if (el.editUserId) el.editUserId.value = user.id || '';
    if (el.editUserOriginalUsername) el.editUserOriginalUsername.value = user.username;
    if (el.editUserUsername) el.editUserUsername.value = user.username;
    if (el.editUserFullName) el.editUserFullName.value = user.fullName || '';
    if (el.editUserEmail) el.editUserEmail.value = user.email || '';
    if (el.editUserRole) el.editUserRole.value = user.role || 'user';
    if (el.editUserStatus) el.editUserStatus.value = user.status || 'active';
    if (el.editUserPassword) el.editUserPassword.value = '';

    if (el.editUserModal) el.editUserModal.classList.add('show');
    if (el.editUserFullName) el.editUserFullName.focus();
  }

  function closeEditUserModal() {
    if (el.editUserModal) el.editUserModal.classList.remove('show');
  }

  async function handleEditUserSubmit(e) {
    e.preventDefault();
    clearErrors();

    const id = el.editUserId.value;
    const originalUsername = el.editUserOriginalUsername.value;
    const username = el.editUserUsername.value.trim();
    const fullName = el.editUserFullName.value.trim();
    const email = el.editUserEmail.value.trim();
    const role = el.editUserRole.value;
    const status = el.editUserStatus.value;
    const password = el.editUserPassword.value;

    if (!username) {
      showFieldError('errEditUserUsername', currentLang === 'ar' ? 'اسم المستخدم مطلوب' : 'Username is required');
      return;
    }

    if (!fullName) {
      showFieldError('errEditUserFullName', currentLang === 'ar' ? 'الاسم الكامل مطلوب' : 'Full name is required');
      return;
    }

    if (password && password.length < 8) {
      showFieldError('errEditUserPassword', currentLang === 'ar' ? 'كلمة المرور يجب أن لا تقل عن 8 خانات' : 'Password must be at least 8 characters');
      return;
    }

    // Call API if server available
    if (typeof TrackerAPI !== 'undefined' && TrackerAPI.isHttpServer) {
      try {
        const payload = {
          id,
          originalUsername,
          username,
          fullName,
          email,
          role,
          status
        };
        if (password) payload.password = password;

        const res = await TrackerAPI.updateUser(payload);
        if (!res.success) {
          showFieldError('errEditUserUsername', res.message || 'Update failed');
          return;
        }

        // Update local usersList cache
        const idx = usersList.findIndex(u => u.username.toLowerCase() === originalUsername.toLowerCase());
        if (idx !== -1) {
          usersList[idx].username = username;
          usersList[idx].fullName = fullName;
          usersList[idx].email = email;
          usersList[idx].role = role;
          usersList[idx].status = status;
          if (password) usersList[idx].password = password;
          saveUsers();
        }

        // If active user edited their own profile, sync session
        if (currentUser && currentUser.username.toLowerCase() === originalUsername.toLowerCase()) {
          currentUser.username = username;
          currentUser.fullName = fullName;
          currentUser.role = role;
          saveSession();
          updateUserUI();
        }

        renderUsersTable();
        closeEditUserModal();
        showToast(currentLang === 'ar' ? `تم تحديث بيانات المستخدم "${username}" وكلمة المرور بنجاح!` : `User "${username}" and password updated successfully!`, 'success');
        return;
      } catch (err) {
        console.warn('API updateUser fallback:', err);
      }
    }

    // Local fallback
    const idx = usersList.findIndex(u => u.username.toLowerCase() === originalUsername.toLowerCase());
    if (idx !== -1) {
      usersList[idx].username = username;
      usersList[idx].fullName = fullName;
      usersList[idx].email = email;
      usersList[idx].role = role;
      usersList[idx].status = status;
      if (password) usersList[idx].password = password;
      saveUsers();
    }

    if (currentUser && currentUser.username.toLowerCase() === originalUsername.toLowerCase()) {
      currentUser.username = username;
      currentUser.fullName = fullName;
      currentUser.role = role;
      saveSession();
      updateUserUI();
    }

    renderUsersTable();
    closeEditUserModal();
    showToast(i18n[currentLang].toastUserUpdated, 'success');
  }

  async function handleAddUserSubmit(e) {
    e.preventDefault();
    clearErrors();

    const username = el.newUsername.value.trim();
    const fullName = el.newUserFullName.value.trim();
    const password = el.newUserPassword.value;
    const role = el.newUserRole.value || 'user';

    if (!username) {
      showFieldError('errNewUsername', currentLang === 'ar' ? 'اسم المستخدم مطلوب' : 'Username is required');
      return;
    }

    if (!fullName) {
      showFieldError('errNewUserFullName', currentLang === 'ar' ? 'الاسم الكامل مطلوب' : 'Full name is required');
      return;
    }

    if (password.length < 8) {
      showFieldError('errNewUserPassword', currentLang === 'ar' ? 'كلمة المرور يجب أن لا تقل عن 8 خانات' : 'Password must be at least 8 characters');
      return;
    }

    // Call API to create user in MySQL
    if (typeof TrackerAPI !== 'undefined' && TrackerAPI.isHttpServer) {
      try {
        const res = await TrackerAPI.createUser({
          username,
          password,
          fullName,
          role
        });

        if (!res.success) {
          showFieldError('errNewUsername', res.message || 'Failed to create user in database');
          return;
        }

        const newUser = {
          id: res.data ? res.data.id : `u_${Date.now()}`,
          username: res.data ? res.data.username : username,
          fullName: res.data ? res.data.fullName : fullName,
          password: password,
          role: res.data ? res.data.role : role,
          createdAt: new Date().toISOString().split('T')[0]
        };

        usersList.push(newUser);
        saveUsers();
        renderUsersTable();

        el.newUsername.value = '';
        el.newUserFullName.value = '';
        el.newUserPassword.value = '';
        el.addUserCard.style.display = 'none';

        showToast(currentLang === 'ar' ? `تم إنشاء المستخدم "${username}" بنجاح! يمكنه تسجيل الدخول الآن.` : `User "${username}" created successfully! They can log in now.`, 'success');
        return;
      } catch (err) {
        console.warn('API createUser fallback to local:', err);
      }
    }

    // LocalStorage fallback for offline mode
    const exists = usersList.some(u => u.username.toLowerCase() === username.toLowerCase());
    if (exists) {
      showFieldError('errNewUsername', currentLang === 'ar' ? 'اسم المستخدم مسجل مسبقاً' : 'Username already exists');
      return;
    }

    const newUser = {
      id: `u_${Date.now()}`,
      username,
      fullName,
      password,
      role,
      createdAt: new Date().toISOString().split('T')[0]
    };

    usersList.push(newUser);
    saveUsers();
    renderUsersTable();

    el.newUsername.value = '';
    el.newUserFullName.value = '';
    el.newUserPassword.value = '';
    el.addUserCard.style.display = 'none';

    showToast(i18n[currentLang].toastUserCreated, 'success');
  }

  /**
   * Filter and Sort Projects
   */
  function getProcessedProjects() {
    let result = [...projects];

    // Status / Overdue Filter
    if (currentFilter === 'overdue') {
      result = result.filter(isProjectOverdue);
    } else if (currentFilter !== 'all') {
      result = result.filter(p => p.status === currentFilter);
    }

    // Search Filter
    if (searchQuery) {
      result = result.filter(p => {
        const code = (p.code || '').toLowerCase();
        const nameEn = (p.name_en || p.name || '').toLowerCase();
        const nameAr = (p.name_ar || '').toLowerCase();
        const dept = (p.department || '').toLowerCase();
        const mgrEn = (p.manager_en || p.manager || '').toLowerCase();
        const mgrAr = (p.manager_ar || '').toLowerCase();
        const upEn = (p.latestUpdates_en || p.latestUpdates || '').toLowerCase();
        const upAr = (p.latestUpdates_ar || '').toLowerCase();
        const status = (p.status || '').toLowerCase();

        return (
          code.includes(searchQuery) ||
          nameEn.includes(searchQuery) ||
          nameAr.includes(searchQuery) ||
          dept.includes(searchQuery) ||
          mgrEn.includes(searchQuery) ||
          mgrAr.includes(searchQuery) ||
          upEn.includes(searchQuery) ||
          upAr.includes(searchQuery) ||
          status.includes(searchQuery)
        );
      });
    }

    // Sorting (Natural numeric sorting for FRDY-01 up to FRDY-10+)
    result.sort((a, b) => {
      if (sortColumn === 'code') {
        const codeA = (a.code || '').trim().toUpperCase();
        const codeB = (b.code || '').trim().toUpperCase();
        const isFrdyA = /^FRDY[\s\-_]?\d+$/i.test(codeA);
        const isFrdyB = /^FRDY[\s\-_]?\d+$/i.test(codeB);

        // Keep FRDY-XX codes grouped first in ascending order (FRDY-01 -> FRDY-10+)
        if (isFrdyA && !isFrdyB) return sortDirection === 'asc' ? -1 : 1;
        if (!isFrdyA && isFrdyB) return sortDirection === 'asc' ? 1 : -1;

        const cmp = codeA.localeCompare(codeB, undefined, { numeric: true, sensitivity: 'base' });
        return sortDirection === 'asc' ? cmp : -cmp;
      }

      let valA, valB;

      if (sortColumn === 'progress') {
        valA = Number(a.progress) || 0;
        valB = Number(b.progress) || 0;
      } else if (sortColumn === 'department') {
        valA = getProjectField(a, 'department').toLowerCase();
        valB = getProjectField(b, 'department').toLowerCase();
      } else if (sortColumn === 'manager') {
        valA = getProjectField(a, 'manager').toLowerCase();
        valB = getProjectField(b, 'manager').toLowerCase();
      } else {
        valA = (a[sortColumn] || '').toString().toLowerCase();
        valB = (b[sortColumn] || '').toString().toLowerCase();
      }

      if (valA < valB) return sortDirection === 'asc' ? -1 : 1;
      if (valA > valB) return sortDirection === 'asc' ? 1 : -1;
      return 0;
    });

    return result;
  }

  /**
   * Update KPI Cards & Filter Counters
   */
  function updateKPIs() {
    const total = projects.length;
    const inProgress = projects.filter(p => p.status === 'In Progress').length;
    const delayed = projects.filter(p => p.status === 'Delayed / Urgent').length;
    const overdue = projects.filter(isProjectOverdue).length;
    const completed = projects.filter(p => p.status === 'Completed').length;
    const rejected = projects.filter(p => p.status === 'Rejected').length;

    if (el.kpiTotal) el.kpiTotal.textContent = total;
    if (el.kpiInProgress) el.kpiInProgress.textContent = inProgress;
    if (el.kpiDelayed) el.kpiDelayed.textContent = delayed;
    if (el.kpiOverdue) el.kpiOverdue.textContent = overdue;
    if (el.kpiCompleted) el.kpiCompleted.textContent = completed;
    if (el.kpiRejected) el.kpiRejected.textContent = rejected;

    if (el.countAll) el.countAll.textContent = total;
    if (el.countInProgress) el.countInProgress.textContent = inProgress;
    if (el.countDelayed) el.countDelayed.textContent = delayed;
    if (el.countOverdue) el.countOverdue.textContent = overdue;
    if (el.countCompleted) el.countCompleted.textContent = completed;
    if (el.countRejected) el.countRejected.textContent = rejected;
  }

  /**
   * Main Render Routine
   */
  function render() {
    updateKPIs();
    const items = getProcessedProjects();
    const t = i18n[currentLang];

    if (!el.tableBody) return;
    el.tableBody.innerHTML = '';

    if (items.length === 0) {
      if (el.emptyState) el.emptyState.style.display = 'flex';
      if (el.table) el.table.style.display = 'none';
      return;
    }

    if (el.emptyState) el.emptyState.style.display = 'none';
    if (el.table) el.table.style.display = 'table';

    const now = new Date();
    const todayStr = now.toISOString().split('T')[0];

    items.forEach(project => {
      const tr = document.createElement('tr');
      const isDelayed = project.status === 'Delayed / Urgent';
      const isRejected = project.status === 'Rejected';
      if (isDelayed) {
        tr.classList.add('row-delayed-urgent');
      } else if (isRejected) {
        tr.classList.add('row-rejected');
      }

      const pName = getProjectField(project, 'name');
      const pDept = getProjectField(project, 'department');
      const pManager = getProjectField(project, 'manager');
      const pUpdates = getProjectField(project, 'latestUpdates');
      const pUpdatedTime = getProjectField(project, 'updatedAt') || (currentLang === 'ar' ? 'مؤخراً' : 'Recently');
      const pStatusLabel = getLocalizedStatus(project.status);

      // Initial for Avatar
      const initial = pManager ? pManager.trim().charAt(0).toUpperCase() : 'M';
      let avatarClass = 'avatar-k';
      if (['S', 'س'].includes(initial)) avatarClass = 'avatar-s';
      else if (['T', 'ط'].includes(initial)) avatarClass = 'avatar-t';
      else if (['N', 'ن'].includes(initial)) avatarClass = 'avatar-n';
      else if (['D', 'F', 'ف'].includes(initial)) avatarClass = 'avatar-s';

      // Status Class & Fill
      let statusClass = 'in-progress';
      let fillClass = 'fill-in-progress';
      if (project.status === 'Delayed / Urgent') {
        statusClass = 'delayed-urgent';
        fillClass = 'fill-delayed';
      } else if (project.status === 'Completed') {
        statusClass = 'completed';
        fillClass = 'fill-completed';
      } else if (project.status === 'Rejected') {
        statusClass = 'rejected';
        fillClass = 'fill-rejected';
      }

      // Check if overdue (local date accurate) & compute permissions
      const isOverdue = isProjectOverdue(project);
      const allowEdit = canEditProject(project);
      const allowDelete = canDeleteProject();

      if (isOverdue && !isDelayed) {
        tr.classList.add('row-delayed-urgent');
      }

      tr.innerHTML = `
        <!-- Client / Department -->
        <td class="td-dept" data-label="${t.colDept}">
          <div class="dept-cell">
            <div class="dept-icon-box" title="${escapeHTML(pDept)}">
              <svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
                <path d="M17.5 19H9a7 7 0 1 1 6.71-9h1.79a4.5 4.5 0 1 1 0 9Z"></path>
              </svg>
            </div>
            <div class="dept-info">
              <span class="dept-name">${escapeHTML(pDept || (currentLang === 'ar' ? 'عام' : 'General'))}</span>
              <span class="dept-project-code">${escapeHTML(project.code || '')} &bull; ${escapeHTML(pName || '')}</span>
            </div>
          </div>
        </td>

        <!-- Project Manager -->
        <td data-label="${t.colManager}">
          <div class="manager-cell">
            <div class="manager-avatar ${avatarClass}" title="${escapeHTML(pManager)}">
              ${escapeHTML(initial)}
            </div>
            <span class="manager-name">${escapeHTML(pManager || (currentLang === 'ar' ? 'غير محدد' : 'Unassigned'))}</span>
          </div>
        </td>

        <!-- Status -->
        <td data-label="${t.colStatus}">
          <span class="status-pill ${statusClass}">
            <span class="status-dot"></span>
            ${escapeHTML(pStatusLabel)}
          </span>
        </td>

        <!-- Progress -->
        <td data-label="${t.colProgress}">
          <div class="progress-cell">
            <div class="progress-header">
              <span>${t.progressText} ${project.progress || 0}%</span>
            </div>
            <div class="progress-track">
              <div class="progress-fill ${fillClass}" style="width: ${Math.min(100, Math.max(0, project.progress || 0))}%;"></div>
            </div>
          </div>
        </td>

        <!-- Latest Updates (Editable only by Admin or Project Owner) -->
        <td data-label="${t.colUpdates}">
          <div class="update-cell ${allowEdit ? '' : 'update-cell-readonly'}" data-id="${project.id}" title="${allowEdit ? t.inlineEditHint : ''}">
            <div class="update-text">${escapeHTML(pUpdates || (currentLang === 'ar' ? 'لم يتم تسجيل أي تحديث بعد.' : 'No operational update logged yet.'))}</div>
            <div class="update-meta">
              <span>🕒 ${t.updatedPrefix}: ${escapeHTML(pUpdatedTime)}</span>
              ${allowEdit ? `<span class="update-edit-hint">${t.quickEditHint}</span>` : ''}
            </div>
          </div>
        </td>

        <!-- Due Date -->
        <td data-label="${t.colDate}">
          <div class="date-cell ${isOverdue ? 'date-overdue' : ''}">
            <svg viewBox="0 0 24 24" width="15" height="15" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
              <rect x="3" y="4" width="18" height="18" rx="2" ry="2"></rect>
              <line x1="16" y1="2" x2="16" y2="6"></line>
              <line x1="8" y1="2" x2="8" y2="6"></line>
              <line x1="3" y1="10" x2="21" y2="10"></line>
            </svg>
            <span>${escapeHTML(project.dueDate || 'N/A')}</span>
          </div>
          ${isOverdue ? `<span class="overdue-badge">${escapeHTML(t.overdueLabel)}</span>` : ''}
        </td>

        <!-- Actions (RBAC: Owner/Admin Edit, Admin-Only Delete) -->
        <td class="td-actions" data-label="${t.colActions}">
          <div class="actions-cell">
            ${allowEdit ? `
            <button type="button" class="btn-action-icon btn-action-edit" data-id="${project.id}" title="${t.modalEditPrefix}">
              <svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
                <path d="M11 4H4a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2v-7"></path>
                <path d="M18.5 2.5a2.121 2.121 0 0 1 3 3L12 15l-4 1 1-4 9.5-9.5z"></path>
              </svg>
            </button>` : ''}
            ${allowDelete ? `
            <button type="button" class="btn-action-icon btn-action-delete" data-id="${project.id}" title="${t.deleteModalTitle}">
              <svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
                <polyline points="3 6 5 6 21 6"></polyline>
                <path d="M19 6v14a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V6m3 0V4a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2"></path>
              </svg>
            </button>` : ''}
            ${(!allowEdit && !allowDelete) ? `<span class="view-only-pill">${escapeHTML(t.viewOnlyLabel)}</span>` : ''}
          </div>
        </td>
      `;

      // Event delegation (enforcing RBAC)
      const btnEdit = tr.querySelector('.btn-action-edit');
      if (btnEdit && allowEdit) btnEdit.addEventListener('click', () => openEditModal(project.id));

      const btnDelete = tr.querySelector('.btn-action-delete');
      if (btnDelete && allowDelete) btnDelete.addEventListener('click', () => promptDelete(project.id));

      const updateCell = tr.querySelector('.update-cell');
      if (updateCell && allowEdit) updateCell.addEventListener('click', () => openInlineModal(project.id));

      el.tableBody.appendChild(tr);
    });
  }

  /**
   * Generate Next Project Code in sequential FRDY format (FRDY-01..FRDY-10, FRDY-11, FRDY-12...)
   */
  function generateNextCode() {
    const existingCodes = getAllExistingProjectCodes();
    if (window.ProjectCodeSelect && typeof window.ProjectCodeSelect.computeNextFrdyCode === 'function') {
      return window.ProjectCodeSelect.computeNextFrdyCode(existingCodes);
    }

    let maxNum = 0;
    const existingSet = new Set();

    existingCodes.forEach(code => {
      const normalized = String(code).trim().toUpperCase();
      existingSet.add(normalized);
      const match = normalized.match(/^FRDY[\s\-_]?(\d+)$/);
      if (match) {
        const num = parseInt(match[1], 10);
        if (!isNaN(num) && num > maxNum) {
          maxNum = num;
        }
      }
    });

    let nextNum = maxNum + 1;
    let candidate = `FRDY-${String(nextNum).padStart(2, '0')}`;
    while (existingSet.has(candidate)) {
      nextNum++;
      candidate = `FRDY-${String(nextNum).padStart(2, '0')}`;
    }
    return candidate;
  }

  /**
   * Open Add Project Modal
   */
  function openAddModal() {
    ensureProjectCodeSelect();
    clearErrors();
    const t = i18n[currentLang];
    el.editProjectId.value = '';
    activeEditingProjectCode = '';
    customProjectCodes = [];
    el.modalTitle.textContent = t.modalAddTitle;

    if (el.inlineAddCodeBox) el.inlineAddCodeBox.style.display = 'none';
    populateProjectCodeDropdown('AUTO', '');

    if (el.projectCodeHint) {
      el.projectCodeHint.textContent = t.hintProjectCodeSelect;
    }
    el.projectName.value = '';

    // Refresh live next sequential code & used codes from MySQL when online
    if (typeof TrackerAPI !== 'undefined' && TrackerAPI.isHttpServer && typeof TrackerAPI.getNextProjectCode === 'function') {
      TrackerAPI.getNextProjectCode().then(res => {
        if (res && res.success && res.data) {
          if (res.data.next_project_code) {
            nextAutoProjectCode = res.data.next_project_code;
          }
          if (Array.isArray(res.data.used_codes)) {
            liveUsedProjectCodes = res.data.used_codes;
          }
          if (!el.editProjectId.value && el.projectModal.classList.contains('show')) {
            const keepSelected = el.projectCode ? el.projectCode.value : 'AUTO';
            populateProjectCodeDropdown(keepSelected || 'AUTO', '');
          }
        }
      }).catch(() => {});
    }

    // Reset departments dropdown and hide quick-add box
    updateDepartmentsDropdown();
    el.inlineAddDeptBox.style.display = 'none';

    el.projectManager.value = '';
    el.projectStatus.value = 'In Progress';

    // Default due date: 3 weeks from now
    const future = new Date();
    future.setDate(future.getDate() + 21);
    el.dueDate.value = future.toISOString().split('T')[0];

    el.progressRange.value = 0;
    el.progressValBadge.textContent = '0%';
    el.latestUpdates.value = '';

    el.projectModal.classList.add('show');
    el.projectName.focus();
  }

  /**
   * Open Edit Project Modal
   */
  function openEditModal(projectId) {
    const project = projects.find(p => p.id === projectId);
    if (!project) return;
    if (!canEditProject(project)) {
      showToast(currentLang === 'ar' ? 'يمكنك تعديل مشاريعك فقط' : 'You can only edit projects assigned to or created by you.', 'error');
      return;
    }

    ensureProjectCodeSelect();
    clearErrors();
    const t = i18n[currentLang];
    const resolvedCode = project.code || (project.dbId ? `FRDY-${String(project.dbId).padStart(2, '0')}` : '');
    el.editProjectId.value = project.id;
    activeEditingProjectCode = resolvedCode;
    customProjectCodes = [];
    el.modalTitle.textContent = `${t.modalEditPrefix}: ${resolvedCode}`;

    if (el.inlineAddCodeBox) el.inlineAddCodeBox.style.display = 'none';
    populateProjectCodeDropdown(resolvedCode || 'AUTO', resolvedCode);

    if (el.projectCodeHint) {
      el.projectCodeHint.textContent = t.hintProjectCodeEdit;
    }

    // Refresh live used codes & next sequential code when online
    if (typeof TrackerAPI !== 'undefined' && TrackerAPI.isHttpServer && typeof TrackerAPI.getNextProjectCode === 'function') {
      TrackerAPI.getNextProjectCode().then(res => {
        if (res && res.success && res.data) {
          if (res.data.next_project_code) {
            nextAutoProjectCode = res.data.next_project_code;
          }
          if (Array.isArray(res.data.used_codes)) {
            liveUsedProjectCodes = res.data.used_codes;
          }
          if (el.editProjectId.value === project.id && el.projectModal.classList.contains('show')) {
            const keepSelected = el.projectCode ? el.projectCode.value : resolvedCode;
            populateProjectCodeDropdown(keepSelected || resolvedCode, resolvedCode);
          }
        }
      }).catch(() => {});
    }

    el.projectName.value = getProjectField(project, 'name');

    // Update departments dropdown with existing project department
    const dept = project.department || '';
    if (dept && !departmentsList.includes(dept)) {
      departmentsList.push(dept);
      saveDepartments();
    }
    updateDepartmentsDropdown(dept);
    el.inlineAddDeptBox.style.display = 'none';

    el.projectManager.value = getProjectField(project, 'manager');
    el.projectStatus.value = project.status || 'In Progress';
    el.dueDate.value = project.dueDate || '';
    el.progressRange.value = project.progress || 0;
    el.progressValBadge.textContent = `${project.progress || 0}%`;
    el.latestUpdates.value = getProjectField(project, 'latestUpdates');

    el.projectModal.classList.add('show');
    el.projectName.focus();
  }

  function closeProjectModal() {
    el.projectModal.classList.remove('show');
    if (el.inlineAddCodeBox) el.inlineAddCodeBox.style.display = 'none';
    activeEditingProjectCode = '';
    clearErrors();
  }

  /**
   * Validation & Form Submit Handling
   */
  async function handleProjectFormSubmit(e) {
    e.preventDefault();
    ensureProjectCodeSelect();
    clearErrors();
    const t = i18n[currentLang];

    const editId = el.editProjectId.value;
    const existing = editId ? projects.find(p => p.id === editId) : null;

    const selectedCode = (el.projectCode ? el.projectCode.value : 'AUTO').trim().toUpperCase() || 'AUTO';
    const name = el.projectName.value.trim();
    const department = el.clientDepartmentSelect.value.trim();
    const manager = el.projectManager.value.trim();
    const status = el.projectStatus.value;
    const dueDate = el.dueDate.value;
    const progress = parseInt(el.progressRange.value, 10) || 0;
    const updates = el.latestUpdates.value.trim();

    let hasError = false;

    if (selectedCode !== 'AUTO') {
      const existingCodeNorm = existing && existing.code ? String(existing.code).trim().toUpperCase() : '';
      const isCodeChanged = !existing || selectedCode !== existingCodeNorm;
      if (isCodeChanged && !/^[A-Z0-9][A-Z0-9\-_]{1,49}$/.test(selectedCode)) {
        showFieldError(
          'errProjectCode',
          currentLang === 'ar'
            ? 'صيغة كود المشروع غير صالحة (مثال: FRDY-01)'
            : 'Invalid project code format. Use letters, numbers, and hyphens (e.g. FRDY-01).'
        );
        hasError = true;
      } else if (isCodeChanged) {
        const duplicate = projects.find(p => {
          const sameRecord = existing && ((existing.dbId && p.dbId === existing.dbId) || p.id === existing.id);
          return !sameRecord && String(p.code || '').trim().toUpperCase() === selectedCode;
        });
        if (duplicate) {
          showFieldError(
            'errProjectCode',
            currentLang === 'ar'
              ? `كود المشروع '${selectedCode}' مستخدم بالفعل`
              : `Project code '${selectedCode}' is already in use.`
          );
          hasError = true;
        }
      }
    }

    if (!name) {
      showFieldError('errProjectName', currentLang === 'ar' ? 'اسم المشروع مطلوب' : 'Project name is required');
      hasError = true;
    }
    if (!department) {
      showFieldError('errClientDepartment', currentLang === 'ar' ? 'يرجى اختيار أو إضافة القسم' : 'Please select or add a department');
      hasError = true;
    }
    if (!manager) {
      showFieldError('errProjectManager', currentLang === 'ar' ? 'اسم المدير مطلوب' : 'Project manager is required');
      hasError = true;
    }
    if (!dueDate) {
      showFieldError('errDueDate', currentLang === 'ar' ? 'تاريخ التسليم مطلوب' : 'Due date is required');
      hasError = true;
    }
    if (!updates) {
      showFieldError('errLatestUpdates', currentLang === 'ar' ? 'ملخص التحديث مطلوب' : 'Latest updates summary is required');
      hasError = true;
    }

    if (hasError) return;

    const fallbackCode = selectedCode === 'AUTO'
      ? (nextAutoProjectCode || generateNextCode())
      : selectedCode;
    // Persist directly to PHP / MySQL backend first when online
    if (typeof TrackerAPI !== 'undefined' && TrackerAPI.isHttpServer) {
      const apiData = {
        project_code: selectedCode,
        project_name: name,
        client_department: department,
        project_manager: manager,
        status: status,
        progress: progress,
        due_date: dueDate,
        latest_updates: updates
      };

      const submitBtn = el.projectForm ? el.projectForm.querySelector('button[type="submit"]') : null;
      if (submitBtn) {
        submitBtn.disabled = true;
        submitBtn.style.opacity = '0.7';
      }

      try {
        let res;
        if (editId) {
          apiData.id = existing && existing.dbId ? existing.dbId : 0;
          apiData.original_code = existing ? existing.code : editId;
          res = await TrackerAPI.updateProject(apiData);
        } else {
          res = await TrackerAPI.createProject(apiData);
        }

        if (res && res.success) {
          const assignedCode = (res.data && (res.data.project_code || (res.data.project && res.data.project.project_code))) || fallbackCode;
          closeProjectModal();
          await syncWithBackend(true);
          showToast(`${editId ? t.toastProjectUpdated : t.toastProjectAdded} (${assignedCode})`, 'success');
          return;
        } else if (res && !res.networkError) {
          const msg = res.message || 'Failed to save project to database';
          if (res.status === 409 || /project code/i.test(msg)) {
            showFieldError('errProjectCode', msg);
          }
          showToast(msg, 'error');
          return;
        }
      } catch (err) {
        console.warn('API save project fallback to local:', err);
      } finally {
        if (submitBtn) {
          submitBtn.disabled = false;
          submitBtn.style.opacity = '1';
        }
      }
    }

    // Fallback: LocalStorage persistence (Offline / file:// mode)
    if (editId) {
      const idx = projects.findIndex(p => p.id === editId);
      if (idx !== -1) {
        const finalCode = selectedCode === 'AUTO' ? generateNextCode() : selectedCode;
        const updatePayload = {
          ...projects[idx],
          id: finalCode,
          code: finalCode,
          name_en: name,
          name_ar: name,
          department,
          manager_en: manager,
          manager_ar: manager,
          status,
          dueDate,
          progress,
          latestUpdates_en: updates,
          latestUpdates_ar: updates,
          updatedAt_en: 'Just now',
          updatedAt_ar: 'الآن',
          lastModified: new Date().toISOString()
        };

        projects[idx] = updatePayload;
        showToast(`${t.toastProjectUpdated} (${finalCode})`, 'success');
      }
    } else {
      const finalCode = selectedCode === 'AUTO' ? generateNextCode() : selectedCode;
      const newProject = {
        id: finalCode,
        code: finalCode,
        name_en: name,
        name_ar: name,
        department,
        manager_en: manager,
        manager_ar: manager,
        status,
        dueDate,
        progress,
        latestUpdates_en: updates,
        latestUpdates_ar: updates,
        updatedAt_en: 'Just now',
        updatedAt_ar: 'الآن',
        lastModified: new Date().toISOString()
      };
      projects.unshift(newProject);
      showToast(`${t.toastProjectAdded} (${finalCode})`, 'success');
    }

    saveProjects();
    closeProjectModal();
    render();
  }

  function showFieldError(elementId, message) {
    const errEl = document.getElementById(elementId);
    if (errEl) errEl.textContent = message;
  }

  function clearErrors() {
    const errorEls = document.querySelectorAll('.field-error');
    errorEls.forEach(elem => elem.textContent = '');
  }

  /**
   * Inline Edit Modal for Quick Updates
   */
  function openInlineModal(projectId) {
    const project = projects.find(p => p.id === projectId);
    if (!project) return;
    if (!canEditProject(project)) {
      showToast(currentLang === 'ar' ? 'يمكنك تحديث مشاريعك فقط' : 'You can only update projects assigned to or created by you.', 'error');
      return;
    }

    const pName = getProjectField(project, 'name');
    const pDept = getProjectField(project, 'department');
    const pMgr = getProjectField(project, 'manager');
    const pUpdates = getProjectField(project, 'latestUpdates');

    el.inlineProjectId.value = project.id;
    el.inlineProjectInfo.innerHTML = `
      <strong>${escapeHTML(project.code)}</strong>: ${escapeHTML(pName)}<br>
      <span class="text-muted" style="font-size: 0.8rem;">${escapeHTML(pDept)} &bull; ${escapeHTML(pMgr)}</span>
    `;
    el.inlineUpdateText.value = pUpdates || '';
    el.inlineEditModal.classList.add('show');
    el.inlineUpdateText.focus();
  }

  function closeInlineModal() {
    el.inlineEditModal.classList.remove('show');
  }

  async function handleInlineFormSubmit(e) {
    e.preventDefault();
    const id = el.inlineProjectId.value;
    const text = el.inlineUpdateText.value.trim();
    if (!text) return;

    const project = projects.find(p => p.id === id);
    if (!project) {
      closeInlineModal();
      return;
    }

    if (typeof TrackerAPI !== 'undefined' && TrackerAPI.isHttpServer) {
      try {
        const res = await TrackerAPI.quickUpdate(project.dbId || 0, {
          project_code: project.code,
          latest_updates: text,
          status: project.status,
          progress: project.progress
        });
        if (res && res.success) {
          closeInlineModal();
          await syncWithBackend(true);
          showToast(i18n[currentLang].toastUpdateSaved, 'success');
          return;
        } else if (res && !res.networkError) {
          showToast(res.message || 'Failed to save update to database', 'error');
          return;
        }
      } catch (err) {
        console.warn('API quickUpdate fallback to local:', err);
      }
    }

    // Offline fallback
    project.latestUpdates_en = text;
    project.latestUpdates_ar = text;
    project.updatedAt_en = 'Just now';
    project.updatedAt_ar = 'الآن';
    project.lastModified = new Date().toISOString();
    saveProjects();
    render();
    showToast(i18n[currentLang].toastUpdateSaved, 'success');
    closeInlineModal();
  }

  /**
   * Delete Confirmation
   */
  function promptDelete(projectId) {
    if (!canDeleteProject()) {
      showToast(currentLang === 'ar' ? 'الحذف متاح للمسؤول فقط' : 'Only administrators can delete projects.', 'error');
      return;
    }
    const project = projects.find(p => p.id === projectId);
    if (!project) return;

    deleteTargetId = projectId;
    const pName = getProjectField(project, 'name');
    el.deleteProjectName.textContent = `${project.code} (${pName})`;
    el.deleteConfirmModal.classList.add('show');
  }

  function closeDeleteModal() {
    deleteTargetId = null;
    el.deleteConfirmModal.classList.remove('show');
  }

  async function confirmDeleteProject() {
    if (!deleteTargetId) return;
    const target = projects.find(p => p.id === deleteTargetId);
    const code = target ? target.code : 'Project';

    if (target && typeof TrackerAPI !== 'undefined' && TrackerAPI.isHttpServer) {
      try {
        const res = await TrackerAPI.deleteProject({
          id: target.dbId || 0,
          project_code: target.code
        });
        if (res && res.success) {
          closeDeleteModal();
          await syncWithBackend(true);
          showToast(`${code} ${i18n[currentLang].toastProjectDeleted}`, 'info');
          return;
        } else if (res && !res.networkError) {
          showToast(res.message || 'Failed to delete project from database', 'error');
          closeDeleteModal();
          return;
        }
      } catch (err) {
        console.warn('API delete fallback to local:', err);
      }
    }

    projects = projects.filter(p => p.id !== deleteTargetId);
    saveProjects();
    render();
    closeDeleteModal();
    showToast(`${code} ${i18n[currentLang].toastProjectDeleted}`, 'info');
  }

  /**
   * Export to CSV (Bilingual Support)
   */
  function exportToCSV() {
    if (projects.length === 0) {
      showToast(currentLang === 'ar' ? 'لا توجد بيانات للتصدير' : 'No project data to export', 'error');
      return;
    }

    const t = i18n[currentLang];
    const headers = [
      t.lblProjectCode,
      t.lblProjectName,
      t.lblDepartment,
      t.lblManager,
      t.lblStatus,
      `${t.lblProgress} %`,
      t.lblDueDate,
      t.lblUpdates,
      t.updatedPrefix
    ];

    const rows = projects.map(p => [
      `"${(p.code || '').replace(/"/g, '""')}"`,
      `"${getProjectField(p, 'name').replace(/"/g, '""')}"`,
      `"${getProjectField(p, 'department').replace(/"/g, '""')}"`,
      `"${getProjectField(p, 'manager').replace(/"/g, '""')}"`,
      `"${getLocalizedStatus(p.status).replace(/"/g, '""')}"`,
      p.progress || 0,
      `"${p.dueDate || ''}"`,
      `"${getProjectField(p, 'latestUpdates').replace(/"/g, '""')}"`,
      `"${getProjectField(p, 'updatedAt') || ''}"`
    ]);

    const csvContent = 'data:text/csv;charset=utf-8,\uFEFF' + [headers.join(','), ...rows.map(r => r.join(','))].join('\n');
    const encodedUri = encodeURI(csvContent);
    const link = document.createElement('a');
    link.setAttribute('href', encodedUri);
    link.setAttribute('download', `Franchise_Ready_Projects_${currentLang}_${new Date().toISOString().split('T')[0]}.csv`);
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);

    showToast(t.toastCsvExported, 'success');
  }

  /**
   * Toast Notifications
   */
  function showToast(message, type = 'info') {
    if (!el.toastContainer) return;

    const toast = document.createElement('div');
    toast.className = `toast toast-${type}`;

    let icon = 'ℹ️';
    if (type === 'success') icon = '✓';
    else if (type === 'error') icon = '✕';

    toast.innerHTML = `<span>${icon}</span> <span>${escapeHTML(message)}</span>`;
    el.toastContainer.appendChild(toast);

    setTimeout(() => {
      toast.classList.add('show');
    }, 10);

    setTimeout(() => {
      toast.classList.remove('show');
      setTimeout(() => {
        if (toast.parentNode) toast.parentNode.removeChild(toast);
      }, 300);
    }, 3200);
  }

  /**
   * Helper: Escape HTML to prevent XSS
   */
  function escapeHTML(str) {
    if (!str) return '';
    return str
      .toString()
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;')
      .replace(/'/g, '&#039;');
  }

  // Start application on DOM Ready
  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', init);
  } else {
    init();
  }

})();
