import { Outlet } from 'react-router-dom';
import Sidebar from './Sidebar';

function AdminLayout({ sidebarOpen, onCloseSidebar }) {
  return (
    <div className="admin-shell">
      <Sidebar isOpen={sidebarOpen} onClose={onCloseSidebar} />
      <main className="admin-main">
        <div className="admin-content">
          <Outlet />
        </div>
      </main>
    </div>
  );
}

export default AdminLayout;
