import React, { useState, useEffect } from 'react';
import { Button, Modal, message } from 'antd';
import { DownloadOutlined } from '@ant-design/icons';

const PWAInstall = () => {
  const [deferredPrompt, setDeferredPrompt] = useState(null);
  const [showInstallModal, setShowInstallModal] = useState(false);

  useEffect(() => {
    const handleBeforeInstallPrompt = (e) => {
      // Prevent the mini-infobar from appearing on mobile
      e.preventDefault();
      // Stash the event so it can be triggered later
      setDeferredPrompt(e);
      // Show the install modal
      setShowInstallModal(true);
    };

    const handleAppInstalled = () => {
      console.log('PWA was installed');
      setShowInstallModal(false);
      setDeferredPrompt(null);
      message.success('App installed successfully!');
    };

    window.addEventListener('beforeinstallprompt', handleBeforeInstallPrompt);
    window.addEventListener('appinstalled', handleAppInstalled);

    return () => {
      window.removeEventListener('beforeinstallprompt', handleBeforeInstallPrompt);
      window.removeEventListener('appinstalled', handleAppInstalled);
    };
  }, []);

  const handleInstallClick = async () => {
    if (!deferredPrompt) {
      return;
    }

    // Show the install prompt
    deferredPrompt.prompt();

    // Wait for the user to respond to the prompt
    const { outcome } = await deferredPrompt.userChoice;

    if (outcome === 'accepted') {
      console.log('User accepted the install prompt');
    } else {
      console.log('User dismissed the install prompt');
    }

    // Clear the deferredPrompt
    setDeferredPrompt(null);
    setShowInstallModal(false);
  };

  const handleDismiss = () => {
    setShowInstallModal(false);
    // Don't show again for this session
    sessionStorage.setItem('pwa-install-dismissed', 'true');
  };

  // Don't show if user dismissed in this session
  if (sessionStorage.getItem('pwa-install-dismissed')) {
    return null;
  }

  return (
    <Modal
      title={
        <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
          <DownloadOutlined style={{ color: '#1890ff' }} />
          Install Expenzo App
        </div>
      }
      open={showInstallModal}
      onCancel={handleDismiss}
      footer={[
        <Button key="dismiss" onClick={handleDismiss}>
          Maybe Later
        </Button>,
        <Button key="install" type="primary" onClick={handleInstallClick}>
          Install App
        </Button>
      ]}
      centered
    >
      <div style={{ textAlign: 'center', padding: '20px 0' }}>
        <div style={{ fontSize: '48px', marginBottom: '16px' }}>📱</div>
        <h3 style={{ marginBottom: '16px' }}>Install Expenzo</h3>
        <p style={{ color: '#666', marginBottom: '24px' }}>
          Install Expenzo on your device for quick access and offline functionality.
          Get a native app experience with all your financial data at your fingertips.
        </p>
        <div style={{ display: 'flex', flexDirection: 'column', gap: '8px', textAlign: 'left' }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
            <span style={{ color: '#52c41a' }}>✓</span>
            <span>Access from your home screen</span>
          </div>
          <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
            <span style={{ color: '#52c41a' }}>✓</span>
            <span>Works offline</span>
          </div>
          <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
            <span style={{ color: '#52c41a' }}>✓</span>
            <span>Faster loading times</span>
          </div>
          <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
            <span style={{ color: '#52c41a' }}>✓</span>
            <span>Native app experience</span>
          </div>
        </div>
      </div>
    </Modal>
  );
};

export default PWAInstall;
