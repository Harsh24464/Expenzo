import React, { useState, useRef, useCallback } from 'react';
import { Modal, Button, message, Card, Row, Col, Typography, Space, Spin, Progress } from 'antd';
import { CameraOutlined, UploadOutlined, ScanOutlined, CloseOutlined } from '@ant-design/icons';
import Webcam from 'react-webcam';
import Tesseract from 'tesseract.js';
import { motion, AnimatePresence } from 'framer-motion';

const { Title, Text } = Typography;

const ReceiptScanner = ({ visible, onClose, onReceiptScanned }) => {
  const [scanningMode, setScanningMode] = useState('camera'); // 'camera' or 'upload'
  const [isScanning, setIsScanning] = useState(false);
  const [scanProgress, setScanProgress] = useState(0);
  const [scannedData, setScannedData] = useState(null);
  const [capturedImage, setCapturedImage] = useState(null);
  const webcamRef = useRef(null);
  const fileInputRef = useRef(null);

  const videoConstraints = {
    width: 1280,
    height: 720,
    facingMode: "environment"
  };

  const capturePhoto = useCallback(() => {
    const imageSrc = webcamRef.current.getScreenshot();
    setCapturedImage(imageSrc);
    setScanningMode('preview');
  }, [webcamRef]);

  const processImage = async (imageData) => {
    try {
      setIsScanning(true);
      setScanProgress(0);

      const { data: { text } } = await Tesseract.recognize(
        imageData,
        'eng',
        {
          logger: m => {
            if (m.status === 'recognizing text') {
              setScanProgress(Math.round(m.progress * 100));
            }
          }
        }
      );

      // Parse the scanned text to extract expense information
      const parsedData = parseReceiptText(text);
      setScannedData(parsedData);
      setScanProgress(100);
      
      message.success('Receipt scanned successfully!');
    } catch (error) {
      console.error('OCR Error:', error);
      message.error('Failed to scan receipt. Please try again.');
    } finally {
      setIsScanning(false);
    }
  };

  const normalizeAmount = (raw) => {
    if (!raw) return 0;
    const cleaned = raw.replace(/[,\s]/g, '').replace(/[₹$]/g, '');
    return parseFloat(cleaned) || 0;
  };

  const parseReceiptText = (text) => {
    // Simple parsing logic - enhanced for INR
    const lines = text.split('\n').filter(line => line.trim());
    
    // Patterns: ₹, Rs, INR and optional commas/decimals
    const amountPattern = /(?:₹|INR\s*|Rs\.?\s*|Rupees\s*)?([0-9]{1,3}(?:,[0-9]{2,3})*(?:\.[0-9]{1,2})|[0-9]+(?:\.[0-9]{1,2})?)/gi;
    const datePattern = /(\d{1,2}[\/-]\d{1,2}[\/-]\d{2,4})/g;
    
    let merchant = '';
    let amount = 0;
    let date = new Date();
    let items = [];

    // Extract merchant name (usually first line)
    if (lines.length > 0) {
      merchant = lines[0].trim();
    }

    // Extract amounts (prefer lines containing 'Total' or 'Grand Total')
    const totals = [];
    lines.forEach(line => {
      if (/total/i.test(line)) {
        const matches = [...line.matchAll(amountPattern)];
        if (matches.length) totals.push(matches[matches.length - 1][1]);
      }
    });
    if (totals.length) {
      amount = normalizeAmount(totals[totals.length - 1]);
    } else {
      const matches = [...text.matchAll(amountPattern)];
      if (matches.length) amount = normalizeAmount(matches[matches.length - 1][1]);
    }

    // Extract date
    const dates = text.match(datePattern);
    if (dates && dates.length > 0) {
      date = new Date(dates[0]);
    }

    // Extract items (lines that might be products)
    lines.forEach(line => {
      const lineMatches = [...line.matchAll(amountPattern)];
      if (lineMatches.length > 0 && !/total|subtotal|tax|vat|gst/i.test(line)) {
        const firstAmount = lineMatches[0][1];
        const name = line.replace(amountPattern, '').trim();
        if (name.length > 0) {
          items.push({
            name,
            amount: normalizeAmount(firstAmount)
          });
        }
      }
    });

    return {
      merchant,
      amount,
      date,
      items,
      rawText: text,
      currency: 'INR'
    };
  };

  const handleFileUpload = (file) => {
    const reader = new FileReader();
    reader.onload = (e) => {
      setCapturedImage(e.target.result);
      setScanningMode('preview');
    };
    reader.readAsDataURL(file);
    return false; // Prevent default upload
  };

  const handleScan = () => {
    if (capturedImage) {
      processImage(capturedImage);
    }
  };

  const handleUseScannedData = () => {
    if (scannedData) {
      onReceiptScanned(scannedData);
      handleClose();
    }
  };

  const handleClose = () => {
    setScanningMode('camera');
    setCapturedImage(null);
    setScannedData(null);
    setScanProgress(0);
    setIsScanning(false);
    onClose();
  };

  const renderCameraView = () => (
    <motion.div
      initial={{ opacity: 0, scale: 0.9 }}
      animate={{ opacity: 1, scale: 1 }}
      exit={{ opacity: 0, scale: 0.9 }}
      className="receipt-scanner-camera"
    >
      <Card className="camera-container">
        <Webcam
          audio={false}
          ref={webcamRef}
          screenshotFormat="image/jpeg"
          videoConstraints={videoConstraints}
          className="webcam-feed"
        />
        <div className="camera-overlay">
          <div className="scan-frame">
            <div className="corner top-left"></div>
            <div className="corner top-right"></div>
            <div className="corner bottom-left"></div>
            <div className="corner bottom-right"></div>
          </div>
          <Text className="scan-instruction">
            Position receipt within the frame
          </Text>
        </div>
        <Space className="camera-controls">
          <Button
            type="primary"
            icon={<CameraOutlined />}
            size="large"
            onClick={capturePhoto}
            className="capture-btn"
          >
            Capture
          </Button>
          <Button
            icon={<UploadOutlined />}
            onClick={() => fileInputRef.current?.click()}
          >
            Upload Image
          </Button>
        </Space>
        <input
          ref={fileInputRef}
          type="file"
          accept="image/*"
          style={{ display: 'none' }}
          onChange={(e) => e.target.files[0] && handleFileUpload(e.target.files[0])}
        />
      </Card>
    </motion.div>
  );

  const renderPreviewView = () => (
    <motion.div
      initial={{ opacity: 0, x: 50 }}
      animate={{ opacity: 1, x: 0 }}
      exit={{ opacity: 0, x: -50 }}
      className="receipt-preview"
    >
      <Card>
        <Title level={4}>Receipt Preview</Title>
        <img
          src={capturedImage}
          alt="Captured receipt"
          className="preview-image"
        />
        <Space className="preview-controls">
          <Button
            type="primary"
            icon={<ScanOutlined />}
            onClick={handleScan}
            loading={isScanning}
          >
            Scan Receipt
          </Button>
          <Button onClick={() => setScanningMode('camera')}>
            Retake
          </Button>
        </Space>
      </Card>
    </motion.div>
  );

  const renderScanningView = () => (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      className="scanning-view"
    >
      <Card className="scanning-card">
        <div className="scanning-content">
          <Spin size="large" />
          <Title level={4}>Scanning Receipt...</Title>
          <Progress
            percent={scanProgress}
            status={scanProgress === 100 ? 'success' : 'active'}
            strokeColor={{
              '0%': '#108ee9',
              '100%': '#87d068',
            }}
          />
          <Text type="secondary">
            Extracting text and analyzing receipt data
          </Text>
        </div>
      </Card>
    </motion.div>
  );

  const renderScannedData = () => (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      className="scanned-data"
    >
      <Card>
        <Title level={4}>Scanned Receipt Data</Title>
        <Row gutter={[16, 16]}>
          <Col span={24}>
            <div className="data-field">
              <Text strong>Merchant:</Text>
              <Text>{scannedData.merchant}</Text>
            </div>
          </Col>
          <Col span={12}>
            <div className="data-field">
              <Text strong>Amount:</Text>
              <Text>₹{scannedData.amount.toFixed(2)}</Text>
            </div>
          </Col>
          <Col span={12}>
            <div className="data-field">
              <Text strong>Date:</Text>
              <Text>{scannedData.date.toLocaleDateString()}</Text>
            </div>
          </Col>
          {scannedData.items.length > 0 && (
            <Col span={24}>
              <div className="data-field">
                <Text strong>Items:</Text>
                <ul className="items-list">
                  {scannedData.items.map((item, index) => (
                    <li key={index}>
                      {item.name} - ₹{item.amount.toFixed(2)}
                    </li>
                  ))}
                </ul>
              </div>
            </Col>
          )}
        </Row>
        <Space className="data-controls">
          <Button
            type="primary"
            onClick={handleUseScannedData}
            className="use-data-btn"
          >
            Use This Data
          </Button>
          <Button onClick={() => setScanningMode('camera')}>
            Scan Again
          </Button>
        </Space>
      </Card>
    </motion.div>
  );

  return (
    <Modal
      title={
        <div className="modal-header">
          <ScanOutlined />
          <span>Receipt Scanner</span>
        </div>
      }
      open={visible}
      onCancel={handleClose}
      footer={null}
      width={800}
      className="receipt-scanner-modal"
      closeIcon={<CloseOutlined />}
    >
      <div className="receipt-scanner-content">
        <AnimatePresence mode="wait">
          {scanningMode === 'camera' && renderCameraView()}
          {scanningMode === 'preview' && !isScanning && !scannedData && renderPreviewView()}
          {isScanning && renderScanningView()}
          {scannedData && renderScannedData()}
        </AnimatePresence>
      </div>

      <style jsx>{`
        .receipt-scanner-modal .ant-modal-header {
          background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
          color: white;
          border-radius: 8px 8px 0 0;
        }

        .receipt-scanner-modal .ant-modal-title {
          color: white;
          display: flex;
          align-items: center;
          gap: 8px;
        }

        .receipt-scanner-content {
          min-height: 400px;
        }

        .camera-container {
          position: relative;
          overflow: hidden;
          border-radius: 12px;
        }

        .webcam-feed {
          width: 100%;
          height: 400px;
          object-fit: cover;
          border-radius: 8px;
        }

        .camera-overlay {
          position: absolute;
          top: 0;
          left: 0;
          right: 0;
          bottom: 0;
          display: flex;
          flex-direction: column;
          align-items: center;
          justify-content: center;
          pointer-events: none;
        }

        .scan-frame {
          position: relative;
          width: 300px;
          height: 200px;
          border: 2px dashed rgba(255, 255, 255, 0.8);
          border-radius: 12px;
        }

        .corner {
          position: absolute;
          width: 20px;
          height: 20px;
          border: 3px solid #1890ff;
        }

        .corner.top-left {
          top: -3px;
          left: -3px;
          border-right: none;
          border-bottom: none;
        }

        .corner.top-right {
          top: -3px;
          right: -3px;
          border-left: none;
          border-bottom: none;
        }

        .corner.bottom-left {
          bottom: -3px;
          left: -3px;
          border-right: none;
          border-top: none;
        }

        .corner.bottom-right {
          bottom: -3px;
          right: -3px;
          border-left: none;
          border-top: none;
        }

        .scan-instruction {
          color: white;
          background: rgba(0, 0, 0, 0.6);
          padding: 8px 16px;
          border-radius: 20px;
          margin-top: 20px;
          font-weight: 500;
        }

        .camera-controls {
          margin-top: 16px;
          justify-content: center;
        }

        .capture-btn {
          background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
          border: none;
          height: 48px;
          padding: 0 32px;
          font-size: 16px;
          font-weight: 600;
        }

        .preview-image {
          width: 100%;
          max-height: 300px;
          object-fit: contain;
          border-radius: 8px;
          margin-bottom: 16px;
        }

        .preview-controls {
          justify-content: center;
        }

        .scanning-card {
          text-align: center;
        }

        .scanning-content {
          padding: 40px 20px;
        }

        .data-field {
          margin-bottom: 12px;
          padding: 8px 0;
          border-bottom: 1px solid #f0f0f0;
        }

        .data-field:last-child {
          border-bottom: none;
        }

        .items-list {
          margin: 8px 0 0 0;
          padding-left: 20px;
        }

        .items-list li {
          margin-bottom: 4px;
        }

        .data-controls {
          margin-top: 24px;
          justify-content: center;
        }

        .use-data-btn {
          background: linear-gradient(135deg, #52c41a 0%, #73d13d 100%);
          border: none;
          height: 40px;
          padding: 0 24px;
          font-weight: 600;
        }

        @media (max-width: 768px) {
          .receipt-scanner-modal {
            margin: 0;
            max-width: 100vw;
            top: 0;
            padding-bottom: 0;
          }

          .webcam-feed {
            height: 300px;
          }

          .scan-frame {
            width: 250px;
            height: 150px;
          }
        }
      `}</style>
    </Modal>
  );
};

export default ReceiptScanner;
