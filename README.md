# Wi-Fi Command Center - Enterprise Network Dashboard

A futuristic, professional Wi-Fi monitoring and management dashboard with real-time network monitoring capabilities.

## 🚀 Features

### **Core Dashboard**
- **Real-time monitoring** of Wi-Fi status, connected devices, network speed, and latency
- **Interactive data visualization** with bandwidth charts and signal strength meters
- **Access point coverage heatmap** with visual signal strength indicators
- **Recent network activity** feed with categorized events
- **Responsive design** for desktop, tablet, and mobile devices

### **New Features v2.0**

#### 🔧 **Settings Page**
- **Router Configuration**: Configure your router's API credentials for real-time monitoring
- **Multi-brand Support**: TP-Link, ASUS, Netgear, OpenWrt/DD-WRT, and generic SNMP
- **Connection Testing**: Test router connectivity before saving settings
- **Persistent Storage**: Settings are saved locally and persist across sessions

#### 📡 **Network Scanner**
- **Device Discovery**: Scan your local network to discover connected devices
- **Deep Scan Options**: Comprehensive network scanning with port scanning capabilities
- **Device Details**: View IP addresses, MAC addresses, vendor information, and online status
- **Real-time Progress**: Visual progress bar during scanning operations

#### 🧙 **Connection Wizard**
- **Step-by-Step Setup**: Guided configuration for router connection
- **Auto-Detection**: Automatically detect routers on your network
- **Visual Progress**: 4-step wizard with progress indicators
- **Quick Configuration**: Fast setup for common router brands

## 📖 How to Use

### **Getting Started**

1. **Open the Dashboard**: Navigate to `http://localhost:8080` in your browser
2. **Launch the Wizard**: Click the magic wand icon (🧙) in the top-right corner
3. **Follow the Setup**: Complete the 4-step configuration wizard

### **Router Setup**

#### **Using the Connection Wizard**
1. Click the wizard button (🧙) in the header
2. **Step 1**: Welcome screen - Click "Get Started"
3. **Step 2**: Auto-detection - Wait for router detection or select "Manual Setup"
4. **Step 3**: Configuration - Enter your router details:
   - Router IP Address (usually 192.168.1.1)
   - Router Brand (TP-Link, ASUS, Netgear, etc.)
   - Admin Username and Password
5. **Step 4**: Complete - Review your configuration and start monitoring

#### **Manual Configuration via Settings**
1. Navigate to **Settings** from the sidebar
2. **Router Type**: Select your router brand from the dropdown
3. **Network Connection**: Enter router IP and port
4. **Authentication**: Provide admin credentials
5. **API Settings**: Add API key if required
6. **Test Connection**: Verify connectivity before saving
7. **Save Settings**: Store configuration locally

### **Network Scanning**

1. Navigate to **Network Scanner** from the sidebar
2. **Configure Options**:
   - **Deep Scan**: Comprehensive scanning (slower but more thorough)
   - **Port Scan**: Include port scanning in the analysis
3. **Start Scan**: Click the radar button to begin scanning
4. **View Results**: Discovered devices appear in real-time
5. **Device Details**: Click any device for more information

### **Real-time Monitoring**

Once your router is configured:

- **Dashboard Updates**: Metrics update automatically based on your settings
- **Device Count**: Live count of connected devices
- **Network Speed**: Real-time bandwidth monitoring
- **Latency Tracking**: Continuous ping measurements
- **Signal Strength**: Live signal strength indicators

## 🔧 Router Compatibility

### **Supported Router Brands**

| Brand | API Type | Port | Notes |
|-------|----------|-------|-------|
| **TP-Link** | KASA/Cloud API | 80 | Requires TP-Link cloud account |
| **ASUS** | Asuswrt API | 8080 | Asuswrt-Merlin firmware recommended |
| **Netgear** | Nighthawk API | 80 | Netgear Nighthawk series |
| **OpenWrt** | JSON-RPC | 80 | Custom firmware with full API access |
| **DD-WRT** | Web Interface | 80 | Legacy firmware support |
| **Generic** | SNMP | 161 | Universal SNMP protocol |

### **Finding Your Router IP**

1. **Windows**: Open Command Prompt and run `ipconfig`
2. **Mac**: Open Terminal and run `netstat -nr \| grep default`
3. **Linux**: Open Terminal and run `ip route \| grep default`
4. **Mobile**: Check your Wi-Fi settings → Router details

### **Default Router Credentials**

| Brand | Default Username | Default Password |
|-------|------------------|------------------|
| TP-Link | admin | admin |
| ASUS | admin | admin |
| Netgear | admin | password |
| OpenWrt | root | (none) |

## 🎨 Dashboard Features

### **Interactive Elements**
- **Click-to-Copy**: Click any metric value to copy to clipboard
- **Keyboard Shortcuts**: 
  - `Ctrl+R`: Refresh dashboard
  - `Ctrl+F Toggle fullscreen
- **Hover Effects**: All cards and buttons have smooth hover animations
- **Real-time Updates**: Data refreshes automatically based on settings

### **Data Visualization**
- **Bandwidth Charts**: Interactive line graphs with download/upload speeds
- **Signal Meter**: Circular gauge showing signal strength in dBm
- **Coverage Heatmap**: Visual representation of Wi-Fi signal coverage
- **Activity Timeline**: Recent network events with timestamps

### **Responsive Design**
- **Desktop**: Full-featured experience with all panels visible
- **Tablet**: Optimized layout with collapsible sidebar
- **Mobile**: Touch-friendly interface with hamburger menu

## 🔒 Security Notes

- **Local Storage**: Router credentials are stored locally in your browser
- **No Cloud Services**: All data stays on your local network
- **HTTPS Recommended**: Use HTTPS when accessing router admin panels
- **Strong Passwords**: Always use strong admin passwords for your router

## 🚨 Troubleshooting

### **Connection Issues**
1. **Verify Router IP**: Double-check your router's IP address
2. **Check Credentials**: Ensure username and password are correct
3. **Firewall Settings**: Make sure your browser can access the router
4. **Network Access**: Ensure you're on the same network as the router

### **Scanner Not Working**
1. **Network Permissions**: Some networks block scanning
2. **Browser Security**: Modern browsers may limit network scanning
3. **VPN/Proxy**: Disable VPN or proxy connections
4. **Antivirus**: Temporarily disable antivirus software

### **Performance Issues**
1. **Update Interval**: Increase the update interval in settings
2. **Browser Resources**: Close other browser tabs
3. **Network Load**: High network traffic may affect performance

## 🛠️ Development

### **Technologies Used**
- **Frontend**: HTML5, CSS3, JavaScript (ES6+)
- **Charts**: Chart.js for data visualization
- **Icons**: Font Awesome 6
- **Fonts**: Google Fonts (Inter)
- **Styling**: CSS Grid, Flexbox, CSS Variables

### **Browser Compatibility**
- **Chrome/Edge**: Full support
- **Firefox**: Full support
- **Safari**: Full support (iOS 14+)
- **Mobile**: Responsive design for all modern mobile browsers

## 📝 License

This project is for educational and demonstration purposes. Use responsibly and in accordance with your router's terms of service.

## 🤝 Contributing

Feel free to submit issues and enhancement requests!

---

**Note**: This dashboard currently simulates router API responses. For production use, you'll need to implement actual API calls to your specific router's API endpoints.
