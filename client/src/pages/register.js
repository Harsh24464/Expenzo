import React, { useState, useEffect } from "react";
import { Form, Input, Button, message, Result, Typography, Card } from "antd";
import { Link, useNavigate } from "react-router-dom";
import axios from "axios";
import Spinner from "../com/spinner";
import { motion } from "framer-motion";
import "../App.css";
import "../com/register.css";

const Register = () => {
  const navigate = useNavigate();
  const [loading, setLoading] = useState(false);
  const [success, setSuccess] = useState(false);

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
      const { data } = await axios.post("/api/v1/user/register", values);
      setLoading(false);

      if (data?.success) {
        setSuccess(true);
      } else {
        message.error(data?.message || "Something went wrong");
      }
    } catch (error) {
      setLoading(false);
      message.error(error.response?.data?.message || "Server error");
    }
  };

  useEffect(() => {
    if (success) {
      const timer = setTimeout(() => {
        navigate("/login");
      }, 2000);
      return () => clearTimeout(timer);
    }
  }, [success, navigate]);

  if (success) {
    return (
      <div className="register-page" style={{ minHeight: "100vh", display: "flex", alignItems: "center", justifyContent: "center", background: "linear-gradient(135deg, #e0eafc 0%, #cfdef3 100%)" }}>
        <Result
          status="success"
          title="Registration Successful!"
          subTitle="Redirecting you to Login..."
        />
      </div>
    );
  }

  return (
    <div className="register-page" style={{ minHeight: "100vh", display: "flex", alignItems: "center", justifyContent: "center", background: "linear-gradient(135deg, #e0eafc 0%, #cfdef3 100%)" }}>
      <motion.div initial={{ opacity: 0, y: 40 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.7 }} style={{ width: "100%", maxWidth: 400 }}>
        <Card style={{ borderRadius: 24, boxShadow: "0 4px 24px rgba(0,0,0,0.08)", padding: 32 }}>
          <Typography.Title level={2} style={{ textAlign: "center", marginBottom: 24, color: "#3b82f6" }}>Create Your Expenzo Account</Typography.Title>
          {loading && <Spinner />}
          <Form layout="vertical" onFinish={submitHandler} autoComplete="off">
            <Form.Item name="name" label="Name" rules={[{ required: true }]}> 
              <Input size="large" placeholder="Enter your name" style={{ borderRadius: 12 }} />
            </Form.Item>
            <Form.Item name="email" label="Email" rules={[{ required: true, type: "email" }]}> 
              <Input size="large" placeholder="Enter your email" style={{ borderRadius: 12 }} />
            </Form.Item>
            <Form.Item name="password" label="Password" rules={[{ required: true }]}> 
              <Input.Password size="large" placeholder="Create a password" style={{ borderRadius: 12 }} />
            </Form.Item>
            <Form.Item>
              <Button type="primary" htmlType="submit" block size="large" style={{ borderRadius: 12, fontWeight: "bold" }}>
                Register
              </Button>
            </Form.Item>
          </Form>
          <Typography.Paragraph style={{ textAlign: "center", marginTop: 16 }}>
            Already have an account? <Link to="/login">Login</Link>
          </Typography.Paragraph>
        </Card>
      </motion.div>
    </div>
  );
};

export default Register;
