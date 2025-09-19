import React from "react";
import { Link } from "react-router-dom";
import { motion } from "framer-motion";
import { FaWallet, FaPiggyBank, FaChartLine, FaMoneyBillWave } from "react-icons/fa";
import { Button, Card, Typography, Row, Col } from "antd";
import { colors } from "../theme/designSystem";
import "../App.css";

const features = [
	{
		icon: <FaWallet size={40} color={colors.primary} />,
		title: "Smart Budgeting",
		desc: "Track expenses, set budgets, and save more with intelligent insights.",
	},
	{
		icon: <FaPiggyBank size={40} color={colors.success} />,
		title: "Savings Goals",
		desc: "Set and track savings goals to achieve your financial dreams.",
	},
	{
		icon: <FaChartLine size={40} color={colors.warning} />,
		title: "Analytics",
		desc: "Visualize your spending patterns and optimize your finances.",
	},
	{
		icon: <FaMoneyBillWave size={40} color={colors.info} />,
		title: "Multi-Currency",
		desc: "Manage transactions in multiple currencies with ease.",
	},
];

const testimonials = [
	{
		name: "Amit S.",
		text: "Expenzo helped me save 20% more every month! The analytics are amazing.",
	},
	{
		name: "Priya K.",
		text: "The budgeting and goal tracker features are a game changer for my finances.",
	},
];

const LandingPage = () => (
	<div className="landing-page" style={{ background: "linear-gradient(135deg, #e0eafc 0%, #cfdef3 100%)", minHeight: "100vh" }}>
		<motion.div initial={{ opacity: 0, y: -40 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.8 }} style={{ padding: "64px 0 32px 0", textAlign: "center" }}>
			<Typography.Title style={{ fontSize: 48, color: colors.primary, marginBottom: 16 }}>Expenzo</Typography.Title>
			<Typography.Title level={3} style={{ color: colors.text, marginBottom: 32 }}>
				Modern Finance Tracker for Smarter Living
			</Typography.Title>
			<Typography.Paragraph style={{ fontSize: 18, color: colors.textSecondary, maxWidth: 600, margin: "0 auto 32px auto" }}>
				Take control of your money with beautiful analytics, smart budgeting, and goal tracking. Expenzo makes personal finance effortless and engaging.
			</Typography.Paragraph>
			<Link to="/home">
				<Button type="primary" size="large" style={{ background: colors.primary, borderRadius: 24, padding: "0 32px", fontWeight: "bold" }}>
					Get Started
				</Button>
			</Link>
		</motion.div>

		<div style={{ maxWidth: 1200, margin: "0 auto", padding: "32px 16px" }}>
			<Row gutter={[32, 32]} justify="center">
				{features.map((feature, idx) => (
					<Col xs={24} sm={12} md={6} key={feature.title}>
						<motion.div initial={{ opacity: 0, y: 40 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.2 + idx * 0.1, duration: 0.6 }}>
							<Card hoverable style={{ borderRadius: 20, boxShadow: "0 4px 24px rgba(0,0,0,0.08)", textAlign: "center", minHeight: 220 }}>
								<div style={{ marginBottom: 16 }}>{feature.icon}</div>
								<Typography.Title level={4} style={{ color: colors.primary }}>{feature.title}</Typography.Title>
								<Typography.Paragraph style={{ color: colors.textSecondary }}>{feature.desc}</Typography.Paragraph>
							</Card>
						</motion.div>
					</Col>
				))}
			</Row>
		</div>

		<div style={{ background: "#fff", padding: "48px 0", margin: "48px 0 0 0" }}>
			<Typography.Title level={3} style={{ textAlign: "center", color: colors.primary, marginBottom: 32 }}>What Our Users Say</Typography.Title>
			<Row gutter={[32, 32]} justify="center">
				{testimonials.map((t, idx) => (
					<Col xs={24} sm={12} md={8} key={t.name}>
						<motion.div initial={{ opacity: 0, y: 40 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.3 + idx * 0.1, duration: 0.6 }}>
							<Card style={{ borderRadius: 16, boxShadow: "0 2px 12px rgba(0,0,0,0.06)", minHeight: 140 }}>
								<Typography.Paragraph style={{ fontStyle: "italic", color: colors.textSecondary }}>
									"{t.text}"
								</Typography.Paragraph>
								<Typography.Text strong style={{ color: colors.primary }}>{t.name}</Typography.Text>
							</Card>
						</motion.div>
					</Col>
				))}
			</Row>
		</div>

		<footer style={{ background: colors.primary, color: "#fff", padding: "32px 0", textAlign: "center", marginTop: 48, borderTopLeftRadius: 32, borderTopRightRadius: 32 }}>
			<Typography.Title level={4} style={{ color: "#fff" }}>Expenzo</Typography.Title>
			<Typography.Paragraph style={{ color: "#fff", marginBottom: 0 }}>
				&copy; {new Date().getFullYear()} Expenzo. All rights reserved.
			</Typography.Paragraph>
		</footer>
	</div>
);

export default LandingPage;
