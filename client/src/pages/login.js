import React, { useState, useEffect } from "react";
import { Form, Input, Button, message, Result, Typography, Card, Modal } from "antd";
import { Link, useNavigate } from "react-router-dom";
import axios from "axios";
import Spinner from "../com/spinner";
import { motion } from "framer-motion";
import "../App.css";
import "../com/login.css";

const Login = () => {
  const navigate = useNavigate();
  const [loading, setLoading] = useState(false);
  const [success, setSuccess] = useState(false);
  const [forgotModalVisible, setForgotModalVisible] = useState(false);
  const [forgotLoading, setForgotLoading] = useState(false);

  useEffect(() => {
    const userData = localStorage.getItem("user");
    if (userData) {
      try {
        JSON.parse(userData);
        navigate("/");
      } catch (parseError) {
        console.error("Error parsing user data:", parseError);
        localStorage.removeItem("user");
      }
    }
  }, [navigate]);

  const submitHandler = async (values) => {
    try {
      setLoading(true);
      const { data } = await axios.post("/api/v1/user/login", values);
      setLoading(false);

      if (data?.success) {
        localStorage.setItem("user", JSON.stringify(data.user));
        localStorage.setItem("token", data.token);
        setSuccess(true);
      } else {
        message.error(data?.message || "Invalid email or password");
      }
    } catch (error) {
      setLoading(false);
      message.error(error.response?.data?.message || "Server error");
    }
  };

  const forgotPasswordHandler = async (values) => {
    try {
      setForgotLoading(true);
      const { data } = await axios.post("/api/v1/user/forgot-password", { email: values.email });
      setForgotLoading(false);
      if (data?.success) {
        message.success(data.message);
        setForgotModalVisible(false);
      } else {
        message.error(data?.message || "Failed to send reset link");
      }
    } catch (error) {
      setForgotLoading(false);
      message.error(error.response?.data?.message || "Server error");
    }
  };

  useEffect(() => {
    if (success) {
      const timer = setTimeout(() => {
        navigate("/");
      }, 2000);
      return () => clearTimeout(timer);
    }
  }, [success, navigate]);

  if (success) {
    return (
      <div className="login-page" style={{ minHeight: "100vh", display: "flex", alignItems: "center", justifyContent: "center", background: "linear-gradient(135deg, #e0eafc 0%, #cfdef3 100%)" }}>
        <Result
          status="success"
          title="Login Successful!"
          subTitle="Redirecting you to Dashboard..."
        />
      </div>
    );
  }

  return (
    <div className="login-page" style={{ minHeight: "100vh", display: "flex", alignItems: "center", justifyContent: "center", background: "linear-gradient(135deg, #e0eafc 0%, #cfdef3 100%)" }}>
      <motion.div initial={{ opacity: 0, y: 40 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.7 }} style={{ width: "100%", maxWidth: 400 }}>
        <Card style={{ borderRadius: 24, boxShadow: "0 4px 24px rgba(0,0,0,0.08)", padding: 32 }}>
          <Typography.Title level={2} style={{ textAlign: "center", marginBottom: 24, color: "#3b82f6" }}>Login to Expenzo</Typography.Title>
          {loading && <Spinner />}
          <Form layout="vertical" onFinish={submitHandler} autoComplete="off">
            <Form.Item name="email" label="Email" rules={[{ required: true, type: "email" }]}> 
              <Input size="large" placeholder="Enter your email" style={{ borderRadius: 12 }} />
            </Form.Item>
            <Form.Item name="password" label="Password" rules={[{ required: true }]}> 
              <Input.Password size="large" placeholder="Enter your password" style={{ borderRadius: 12 }} />
            </Form.Item>
            <Form.Item>
              <Button type="primary" htmlType="submit" block size="large" style={{ borderRadius: 12, fontWeight: "bold" }}>
                Login
              </Button>
            </Form.Item>
          </Form>
          <Typography.Paragraph style={{ textAlign: "center", marginTop: 8 }}>
            <Button type="link" onClick={() => setForgotModalVisible(true)} style={{ padding: 0 }}>
              Forgot Password?
            </Button>
          </Typography.Paragraph>
          <Typography.Paragraph style={{ textAlign: "center", marginTop: 16 }}>
            Don't have an account? <Link to="/register">Register</Link>
          </Typography.Paragraph>
        </Card>
      </motion.div>

      <Modal
        title="Reset Password"
        open={forgotModalVisible}
        onCancel={() => setForgotModalVisible(false)}
        footer={null}
      >
        <Form layout="vertical" onFinish={forgotPasswordHandler} autoComplete="off">
          <Form.Item name="email" label="Email" rules={[{ required: true, type: "email" }]}>
            <Input size="large" placeholder="Enter your email" style={{ borderRadius: 12 }} />
          </Form.Item>
          <Form.Item>
            <Button type="primary" htmlType="submit" block size="large" loading={forgotLoading} style={{ borderRadius: 12, fontWeight: "bold" }}>
              Send Reset Link
            </Button>
          </Form.Item>
        </Form>
      </Modal>
    </div>
  );
};

export default Login;
