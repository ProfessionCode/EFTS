
const Layout = ({ children }: { children: React.ReactNode }) => {
  return (
    <div className="layout">      
      <main className="main">
        {children}
      </main>
    </div>
  );
};

export default Layout;