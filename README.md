# 💰 Expenzo - Advanced Financial Management App

![Expenzo Logo](https://img.shields.io/badge/Expenzo-Financial%20Management-blue?style=for-the-badge&logo=calculator)

A comprehensive, mobile-first financial management application built with React, Node.js, and MongoDB. Track expenses, manage budgets, set financial goals, and gain AI-powered insights into your spending habits.

## 🌟 Features

### 💳 Core Financial Management
- **Transaction Tracking**: Add, edit, delete income and expenses
- **Budget Management**: Set monthly/yearly budgets with alerts
- **Goal Setting**: Track savings goals with gamification
- **Multi-Currency Support**: Convert between different currencies
- **Advanced Analytics**: Comprehensive spending insights

### 📱 Mobile-First Design
- **PWA Support**: Install as a native app on mobile devices
- **Responsive Design**: Optimized for all screen sizes
- **Touch Gestures**: Swipe, pull-to-refresh, intuitive navigation
- **Camera Integration**: Scan receipts with OCR technology
- **Offline Support**: Works without internet connection

### 🤖 AI-Powered Features
- **Smart Insights**: AI-generated spending analysis
- **Expense Categorization**: Automatic transaction categorization
- **Spending Predictions**: Forecast future expenses
- **Anomaly Detection**: Identify unusual spending patterns
- **Smart Recommendations**: Personalized financial advice

### 🎨 Advanced UI/UX
- **Dark/Light Theme**: Toggle between themes
- **Custom Categories**: Create personalized expense categories
- **Expense Templates**: Quick entry for recurring transactions
- **Advanced Search**: Filter transactions by multiple criteria
- **Export/Import**: CSV, PDF, Excel support

### 🔒 Security & Privacy
- **JWT Authentication**: Secure user authentication
- **Password Hashing**: Bcrypt encryption
- **Data Validation**: Input sanitization and validation
- **CORS Protection**: Cross-origin request security

## 🚀 Quick Start

### Prerequisites
- Node.js (v18 or higher)
- MongoDB (local or Atlas)
- npm or yarn

### Installation

1. **Clone the repository**
   ```bash
   git clone https://github.com/YOUR_USERNAME/expenzo.git
   cd expenzo
   ```

2. **Install dependencies**
   ```bash
   # Install backend dependencies
   npm install
   
   # Install frontend dependencies
   cd client
   npm install
   cd ..
   ```

3. **Environment Setup**
   ```bash
   # Create .env file in root directory
   cp .env.example .env
   
   # Edit .env with your configuration
   MONGODB_URI=mongodb://localhost:27017/expenzo
   JWT_SECRET=your-super-secret-jwt-key
   PORT=8080
   ```

4. **Start the application**
   ```bash
   # Development mode (both frontend and backend)
   npm run dev
   
   # Or start separately
   npm run server  # Backend only
   npm run client  # Frontend only
   ```

5. **Access the application**
   - Frontend: http://localhost:3001
   - Backend API: http://localhost:8080

## 📱 Mobile Installation

### PWA Installation
1. Open the app in your mobile browser
2. Look for "Add to Home Screen" prompt
3. Or manually: Menu → "Add to Home Screen"
4. The app will install like a native app

### Supported Features
- ✅ Offline functionality
- ✅ Camera access for receipt scanning
- ✅ Push notifications
- ✅ Touch gestures
- ✅ Responsive design

## 🛠️ Technology Stack

### Frontend
- **React 18**: Modern UI library
- **Ant Design**: Component library
- **Recharts**: Data visualization
- **Framer Motion**: Animations
- **React Router**: Navigation
- **Axios**: HTTP client
- **Moment.js**: Date handling

### Backend
- **Node.js**: Runtime environment
- **Express.js**: Web framework
- **MongoDB**: Database
- **Mongoose**: ODM
- **JWT**: Authentication
- **Bcrypt**: Password hashing
- **Multer**: File uploads

### Additional Libraries
- **jsPDF**: PDF generation
- **XLSX**: Excel support
- **Tesseract.js**: OCR for receipt scanning
- **Node-cron**: Scheduled tasks

## 📊 API Endpoints

### Authentication
- `POST /api/v1/user/register` - User registration
- `POST /api/v1/user/login` - User login

### Transactions
- `POST /api/v1/transaction/add-transaction` - Add transaction
- `POST /api/v1/transaction/get-transaction` - Get transactions
- `POST /api/v1/transaction/update-transaction` - Update transaction
- `POST /api/v1/transaction/delete-transaction` - Delete transaction

### Budget Management
- `POST /api/v1/budget/create-budget` - Create budget
- `POST /api/v1/budget/get-budgets` - Get budgets
- `POST /api/v1/budget/delete-budget` - Delete budget

### Export/Import
- `POST /api/v1/export/export-csv` - Export to CSV
- `POST /api/v1/export/export-pdf` - Export to PDF
- `POST /api/v1/export/import` - Import transactions

## 🚀 Deployment

### Vercel (Recommended)
1. Push code to GitHub
2. Connect repository to Vercel
3. Configure environment variables
4. Deploy automatically

### Railway
1. Connect GitHub repository
2. Add MongoDB service
3. Configure environment variables
4. Deploy with persistent storage

### Netlify
1. Build frontend: `npm run build`
2. Deploy to Netlify
3. Configure redirects for SPA

See [DEPLOYMENT.md](DEPLOYMENT.md) for detailed deployment instructions.

## 📱 Mobile Features

### Progressive Web App (PWA)
- **Service Worker**: Offline functionality
- **Web App Manifest**: Native app-like experience
- **Responsive Design**: Mobile-first approach
- **Touch Optimization**: Gesture support

### Mobile-Specific Features
- **Camera Integration**: Receipt scanning with OCR
- **Biometric Authentication**: Fingerprint support
- **Offline Mode**: Works without internet
- **Push Notifications**: Real-time alerts
- **Touch Gestures**: Swipe, pull-to-refresh

## 🔧 Configuration

### Environment Variables

#### Backend (.env)
```env
NODE_ENV=production
PORT=8080
MONGODB_URI=mongodb+srv://username:password@cluster.mongodb.net/expenzo
JWT_SECRET=your-super-secret-jwt-key
```

#### Frontend (.env)
```env
REACT_APP_API_URL=https://your-backend-url.com
REACT_APP_ENVIRONMENT=production
```

## 📈 Performance

### Optimization Features
- **Code Splitting**: Lazy loading of components
- **Bundle Optimization**: Minimized bundle size
- **Caching**: Service worker caching
- **Database Indexing**: Optimized queries
- **Image Optimization**: Compressed assets

### Performance Metrics
- **First Contentful Paint**: < 2s
- **Largest Contentful Paint**: < 3s
- **Cumulative Layout Shift**: < 0.1
- **Time to Interactive**: < 4s

## 🤝 Contributing

1. Fork the repository
2. Create a feature branch: `git checkout -b feature-name`
3. Commit changes: `git commit -m 'Add feature'`
4. Push to branch: `git push origin feature-name`
5. Submit a pull request

## 📄 License

This project is licensed under the ISC License - see the [LICENSE](LICENSE) file for details.

## 🆘 Support

### Common Issues
- **Database Connection**: Check MongoDB URI
- **Authentication**: Verify JWT secret
- **Mobile Installation**: Ensure HTTPS in production
- **PWA Features**: Check service worker registration

### Getting Help
- 📧 Email: support@expenzo.com
- 🐛 Issues: [GitHub Issues](https://github.com/YOUR_USERNAME/expenzo/issues)
- 📖 Documentation: [Wiki](https://github.com/YOUR_USERNAME/expenzo/wiki)

## 🎯 Roadmap

### Upcoming Features
- [ ] Two-factor authentication
- [ ] Investment tracking
- [ ] Bill reminders
- [ ] Multi-language support
- [ ] Advanced reporting
- [ ] Team/family accounts
- [ ] Bank integration
- [ ] Credit score monitoring

---

**Built with ❤️ for better financial management**

[![Deploy with Vercel](https://vercel.com/button)](https://vercel.com/new/clone?repository-url=https://github.com/YOUR_USERNAME/expenzo)
[![Deploy with Railway](https://railway.app/button)](https://railway.app/new/template?template=https://github.com/YOUR_USERNAME/expenzo)
