document.addEventListener('DOMContentLoaded', () => {
    const sidebarPanel = document.getElementById('sidebar-panel');
    const sidebarOverlay = document.getElementById('sidebar-overlay');
    const openBtn = document.getElementById('open-sidebar');
    const closeBtn = document.getElementById('close-sidebar');

    const toggleSidebar = () => {
        document.body.classList.toggle('sidebar-open');
    };

    if (openBtn) openBtn.addEventListener('click', toggleSidebar);
    if (closeBtn) closeBtn.addEventListener('click', toggleSidebar);
    if (sidebarOverlay) sidebarOverlay.addEventListener('click', toggleSidebar);

    // Logout Functionality
    const logoutBtns = document.querySelectorAll('.logout-btn');
    logoutBtns.forEach(btn => {
        btn.addEventListener('click', () => {
            localStorage.removeItem('token');
            localStorage.removeItem('user');
            window.location.href = '/index.html';
        });
    });

    // Active State for Sidebar
    const currentPath = window.location.pathname;
    const sidebarLinks = document.querySelectorAll('.nav-item');
    sidebarLinks.forEach(link => {
        const href = link.getAttribute('href');
        if (href && (currentPath === href || (currentPath === '/' && href === '/dashboard'))) {
            link.classList.add('active');
            // Remove active from others
            sidebarLinks.forEach(l => { if(l !== link) l.classList.remove('active'); });
        } else {
            link.classList.remove('active');
        }
    });
});
