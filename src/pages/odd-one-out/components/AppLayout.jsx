import { Outlet } from 'react-router-dom';

import Header from './Header';

export default function AppLayout() {
  return (
    <div className="app-bg app-shell" style={{ minHeight: '100vh' }}>
      <Header />
      <main className="app-page" role="main">
        <div className="app-page-inner">
          <Outlet />
        </div>
      </main>
    </div>
  );
}
