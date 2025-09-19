import React from "react";
import Header from "./header";
import Footer from "./footer";
import "../../theme.css";

const Layout = ({ children }) => {
  return (
    <div className="main-layout gradient-bg">
      <Header />
      <main className="main-content glass-card">
        {children}
      </main>
      <Footer />
    </div>
  );
};

export default Layout;
