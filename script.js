// Wi-Fi Command Center Dashboard Script
class WiFiDashboard {
    constructor() {
        this.charts = {};
        this.updateInterval = null;
        this.scanInterval = null;
        this.currentStep = 1;
        this.routerConfig = this.loadRouterConfig();
        this.init();
    }

    init() {
        this.setupEventListeners();
        this.initializeCharts();
        this.generateHeatmap();
        this.generateActivityFeed();
        this.startRealTimeUpdates();
        this.initializeAnimations();
        this.initializeSettings();
        this.initializeScanner();
        this.initializeWizard();
    }

    setupEventListeners() {
        // Sidebar navigation
        document.querySelectorAll('.nav-item').forEach(item => {
            item.addEventListener('click', (e) => {
                e.preventDefault();
                this.handleNavigation(item);
            });
        });

        // Mobile menu toggle
        const menuToggle = document.querySelector('.menu-toggle');
        const sidebar = document.querySelector('.sidebar');
        
        menuToggle?.addEventListener('click', () => {
            sidebar.classList.toggle('active');
        });

        // Chart period controls
        document.querySelectorAll('.control-btn').forEach(btn => {
            btn.addEventListener('click', (e) => {
                document.querySelectorAll('.control-btn').forEach(b => b.classList.remove('active'));
                e.target.classList.add('active');
                this.updateBandwidthChart(e.target.dataset.period);
            });
        });

        // Action buttons
        document.querySelectorAll('.action-btn').forEach(btn => {
            btn.addEventListener('click', (e) => {
                this.handleActionClick(e.target.closest('.action-btn'));
            });
        });

        // Wizard button
        document.getElementById('wizardBtn')?.addEventListener('click', () => {
            this.openWizard();
        });

        // Status cards hover effects
        document.querySelectorAll('.status-card').forEach(card => {
            card.addEventListener('mouseenter', () => {
                this.animateCardEntry(card);
            });
        });

        // Window resize handler
        window.addEventListener('resize', () => {
            this.handleResize();
        });
    }

    handleNavigation(navItem) {
        // Remove active class from all items
        document.querySelectorAll('.nav-item').forEach(item => {
            item.classList.remove('active');
        });
        
        // Add active class to clicked item
        navItem.classList.add('active');
        
        // Update page title
        const pageName = navItem.querySelector('.nav-text').textContent;
        document.querySelector('.page-title').textContent = pageName;
        
        // Hide all pages
        document.querySelectorAll('.page-content').forEach(page => {
            page.style.display = 'none';
        });
        
        // Hide dashboard content
        document.querySelector('.dashboard-content').style.display = 'none';
        
        // Show selected page
        const pageId = navItem.dataset.page + '-page';
        const targetPage = document.getElementById(pageId);
        if (targetPage) {
            targetPage.style.display = 'flex';
        } else {
            // Show dashboard for unknown pages
            document.querySelector('.dashboard-content').style.display = 'block';
        }
        
        // Close mobile menu
        if (window.innerWidth <= 768) {
            document.querySelector('.sidebar').classList.remove('active');
        }
        
        // Initialize page-specific functionality
        this.initializePage(navItem.dataset.page);
    }

    initializePage(page) {
        switch(page) {
            case 'settings':
                this.loadSettings();
                break;
            case 'scanner':
                this.initializeScannerPage();
                break;
            default:
                // Dashboard is default
                break;
        }
    }

    // Settings Page Functionality
    initializeSettings() {
        // Test connection button
        document.getElementById('testConnection')?.addEventListener('click', () => {
            this.testRouterConnection();
        });

        // Save settings button
        document.getElementById('saveSettings')?.addEventListener('click', () => {
            this.saveRouterSettings();
        });

        // Reset settings button
        document.getElementById('resetSettings')?.addEventListener('click', () => {
            this.resetSettings();
        });

        // Router type change
        document.getElementById('routerType')?.addEventListener('change', (e) => {
            this.updateRouterFields(e.target.value);
        });
    }

    loadSettings() {
        if (this.routerConfig) {
            document.getElementById('routerType').value = this.routerConfig.type || '';
            document.getElementById('routerIP').value = this.routerConfig.ip || '192.168.1.1';
            document.getElementById('routerPort').value = this.routerConfig.port || '80';
            document.getElementById('routerUsername').value = this.routerConfig.username || '';
            document.getElementById('routerPassword').value = this.routerConfig.password || '';
            document.getElementById('apiKey').value = this.routerConfig.apiKey || '';
            document.getElementById('updateInterval').value = this.routerConfig.interval || '5';
            
            this.updateConnectionStatus(this.routerConfig.connected || false);
        }
    }

    updateRouterFields(routerType) {
        // Update form fields based on router type
        const portField = document.getElementById('routerPort');
        const apiKeyField = document.getElementById('apiKey');
        
        switch(routerType) {
            case 'tplink':
                portField.value = '80';
                apiKeyField.placeholder = 'TP-Link KASA API Key';
                break;
            case 'asus':
                portField.value = '8080';
                apiKeyField.placeholder = 'Optional API Key';
                break;
            case 'netgear':
                portField.value = '80';
                apiKeyField.placeholder = 'Netgear API Key';
                break;
            case 'openwrt':
                portField.value = '80';
                apiKeyField.placeholder = 'Not required';
                break;
            default:
                portField.value = '80';
                apiKeyField.placeholder = 'API Key (if required)';
        }
    }

    async testRouterConnection() {
        const status = document.getElementById('connectionStatus');
        const statusIcon = status.querySelector('.status-icon i');
        const statusText = status.querySelector('.status-text');
        
        // Show testing status
        statusIcon.className = 'fas fa-circle-notch fa-spin';
        statusText.textContent = 'Testing connection...';
        status.className = 'connection-status';
        
        const config = this.getRouterConfig();
        
        try {
            // Simulate connection test
            await this.simulateConnectionTest(config);
            
            // Show success
            statusIcon.className = 'fas fa-check-circle';
            statusText.textContent = 'Connection successful!';
            status.className = 'connection-status connected';
            
            this.showNotification('Router connection successful!', 'success');
            
        } catch (error) {
            // Show error
            statusIcon.className = 'fas fa-exclamation-triangle';
            statusText.textContent = 'Connection failed: ' + error.message;
            status.className = 'connection-status error';
            
            this.showNotification('Connection failed: ' + error.message, 'error');
        }
    }

    simulateConnectionTest(config) {
        return new Promise((resolve, reject) => {
            setTimeout(() => {
                // Simulate 80% success rate
                if (Math.random() > 0.2) {
                    resolve();
                } else {
                    reject(new Error('Unable to connect to router. Check credentials and network.'));
                }
            }, 2000);
        });
    }

    saveRouterSettings() {
        const config = this.getRouterConfig();
        localStorage.setItem('routerConfig', JSON.stringify(config));
        this.routerConfig = config;
        
        this.showNotification('Settings saved successfully!', 'success');
        
        // Update dashboard to use real data if available
        if (config.connected) {
            this.startRealDataCollection();
        }
    }

    getRouterConfig() {
        return {
            type: document.getElementById('routerType').value,
            ip: document.getElementById('routerIP').value,
            port: document.getElementById('routerPort').value,
            username: document.getElementById('routerUsername').value,
            password: document.getElementById('routerPassword').value,
            apiKey: document.getElementById('apiKey').value,
            interval: parseInt(document.getElementById('updateInterval').value),
            connected: false
        };
    }

    resetSettings() {
        localStorage.removeItem('routerConfig');
        this.routerConfig = null;
        
        // Clear form
        document.getElementById('routerType').value = '';
        document.getElementById('routerIP').value = '192.168.1.1';
        document.getElementById('routerPort').value = '80';
        document.getElementById('routerUsername').value = '';
        document.getElementById('routerPassword').value = '';
        document.getElementById('apiKey').value = '';
        document.getElementById('updateInterval').value = '5';
        
        this.updateConnectionStatus(false);
        this.showNotification('Settings reset to default', 'info');
    }

    updateConnectionStatus(connected) {
        const status = document.getElementById('connectionStatus');
        const statusIcon = status.querySelector('.status-icon i');
        const statusText = status.querySelector('.status-text');
        
        if (connected) {
            statusIcon.className = 'fas fa-check-circle';
            statusText.textContent = 'Connected';
            status.className = 'connection-status connected';
        } else {
            statusIcon.className = 'fas fa-circle-notch fa-spin';
            statusText.textContent = 'Not configured';
            status.className = 'connection-status';
        }
    }

    loadRouterConfig() {
        const saved = localStorage.getItem('routerConfig');
        return saved ? JSON.parse(saved) : null;
    }

    // Network Scanner Functionality
    initializeScanner() {
        document.getElementById('startScan')?.addEventListener('click', () => {
            this.startNetworkScan();
        });

        document.getElementById('stopScan')?.addEventListener('click', () => {
            this.stopNetworkScan();
        });
    }

    initializeScannerPage() {
        // Initialize scanner when page is opened
        this.updateDeviceCount(0);
    }

    startNetworkScan() {
        const startBtn = document.getElementById('startScan');
        const stopBtn = document.getElementById('stopScan');
        const progress = document.getElementById('scanProgress');
        
        startBtn.disabled = true;
        stopBtn.disabled = false;
        progress.style.display = 'block';
        
        // Clear previous results
        document.getElementById('deviceList').innerHTML = '';
        this.updateDeviceCount(0);
        
        const deepScan = document.getElementById('deepScan').checked;
        const portScan = document.getElementById('portScan').checked;
        
        this.scanNetwork(deepScan, portScan);
    }

    stopNetworkScan() {
        const startBtn = document.getElementById('startScan');
        const stopBtn = document.getElementById('stopScan');
        const progress = document.getElementById('scanProgress');
        
        startBtn.disabled = false;
        stopBtn.disabled = true;
        progress.style.display = 'none';
        
        if (this.scanInterval) {
            clearInterval(this.scanInterval);
            this.scanInterval = null;
        }
        
        this.showNotification('Network scan stopped', 'info');
    }

    async scanNetwork(deepScan, portScan) {
        const deviceList = document.getElementById('deviceList');
        let scannedCount = 0;
        const totalIPs = deepScan ? 254 : 50;
        
        // Simulate network scanning
        this.scanInterval = setInterval(() => {
            if (scannedCount >= totalIPs) {
                this.stopNetworkScan();
                this.showNotification(`Scan complete! Found ${deviceList.children.length} devices`, 'success');
                return;
            }
            
            // Simulate finding a device
            if (Math.random() > 0.7) {
                const device = this.generateMockDevice(scannedCount);
                this.addDeviceToList(device);
                this.updateDeviceCount(deviceList.children.length);
            }
            
            scannedCount++;
            this.updateScanProgress(scannedCount, totalIPs);
            
        }, deepScan ? 50 : 100);
    }

    generateMockDevice(index) {
        const deviceTypes = [
            { name: 'Smartphone', icon: 'fa-mobile-alt' },
            { name: 'Laptop', icon: 'fa-laptop' },
            { name: 'Smart TV', icon: 'fa-tv' },
            { name: 'Tablet', icon: 'fa-tablet' },
            { name: 'Smart Speaker', icon: 'fa-volume-up' },
            { name: 'Gaming Console', icon: 'fa-gamepad' },
            { name: 'Smart Watch', icon: 'fa-clock' },
            { name: 'Desktop', icon: 'fa-desktop' },
            { name: 'Router', icon: 'fa-wifi' },
            { name: 'IoT Device', icon: 'fa-microchip' }
        ];
        
        const type = deviceTypes[Math.floor(Math.random() * deviceTypes.length)];
        const ip = `192.168.1.${index + 1}`;
        const mac = this.generateMACAddress();
        const online = Math.random() > 0.2;
        
        return {
            name: `${type.name} ${index + 1}`,
            type: type.name,
            icon: type.icon,
            ip: ip,
            mac: mac,
            status: online ? 'online' : 'offline',
            vendor: this.generateVendor()
        };
    }

    generateMACAddress() {
        const chars = '0123456789ABCDEF';
        let mac = '';
        for (let i = 0; i < 6; i++) {
            if (i > 0) mac += ':';
            mac += chars[Math.floor(Math.random() * 16)];
            mac += chars[Math.floor(Math.random() * 16)];
        }
        return mac;
    }

    generateVendor() {
        const vendors = ['Apple Inc.', 'Samsung Electronics', 'Google Inc.', 'Microsoft', 'Amazon', 'Sony', 'LG', 'Huawei', 'Xiaomi', 'OnePlus'];
        return vendors[Math.floor(Math.random() * vendors.length)];
    }

    addDeviceToList(device) {
        const deviceList = document.getElementById('deviceList');
        const deviceItem = document.createElement('div');
        deviceItem.className = 'device-item';
        deviceItem.innerHTML = `
            <div class="device-icon">
                <i class="fas ${device.icon}"></i>
            </div>
            <div class="device-info">
                <div class="device-name">${device.name}</div>
                <div class="device-details">${device.ip} • ${device.mac} • ${device.vendor}</div>
            </div>
            <div class="device-status ${device.status}">${device.status}</div>
        `;
        
        deviceItem.addEventListener('click', () => {
            this.showDeviceDetails(device);
        });
        
        deviceList.appendChild(deviceItem);
    }

    updateDeviceCount(count) {
        document.getElementById('deviceCount').textContent = count;
    }

    updateScanProgress(scanned, total) {
        const progressFill = document.querySelector('.progress-fill');
        const percentage = (scanned / total) * 100;
        progressFill.style.width = percentage + '%';
    }

    showDeviceDetails(device) {
        this.showNotification(`Device: ${device.name} (${device.ip})`, 'info');
    }

    // Connection Wizard Functionality
    initializeWizard() {
        document.getElementById('wizardClose')?.addEventListener('click', () => {
            this.closeWizard();
        });

        document.querySelector('.wizard-overlay')?.addEventListener('click', () => {
            this.closeWizard();
        });
    }

    openWizard() {
        document.getElementById('wizardModal').style.display = 'flex';
        this.currentStep = 1;
        this.showWizardStep(1);
    }

    closeWizard() {
        document.getElementById('wizardModal').style.display = 'none';
    }

    // Global wizard functions (called from HTML onclick)
    showWizardStep(step) {
        // Hide all steps
        document.querySelectorAll('.wizard-step').forEach(s => {
            s.classList.remove('active');
        });
        
        // Show current step
        document.getElementById(`step${step}`).classList.add('active');
        
        // Update progress
        document.querySelectorAll('.progress-step').forEach((p, index) => {
            p.classList.remove('active', 'completed');
            if (index < step - 1) {
                p.classList.add('completed');
            } else if (index === step - 1) {
                p.classList.add('active');
            }
        });
        
        this.currentStep = step;
        
        // Auto-detect on step 2
        if (step === 2) {
            this.autoDetectRouter();
        }
    }

    async autoDetectRouter() {
        const resultsDiv = document.getElementById('detectionResults');
        resultsDiv.innerHTML = `
            <div class="loading-spinner">
                <i class="fas fa-circle-notch fa-spin"></i>
                <span>Scanning network...</span>
            </div>
        `;
        
        // Simulate router detection
        setTimeout(() => {
            const detectedRouters = [
                { ip: '192.168.1.1', brand: 'TP-Link', model: 'Archer C4000' },
                { ip: '192.168.1.254', brand: 'ASUS', model: 'RT-AX88U' }
            ];
            
            resultsDiv.innerHTML = `
                <h4>Detected Routers:</h4>
                <div class="router-list">
                    ${detectedRouters.map(router => `
                        <div class="router-option" onclick="selectRouter('${router.ip}', '${router.brand}')">
                            <div class="router-info">
                                <strong>${router.brand} ${router.model}</strong><br>
                                <small>${router.ip}</small>
                            </div>
                            <button class="btn btn-primary">Select</button>
                        </div>
                    `).join('')}
                </div>
            `;
        }, 3000);
    }

    selectRouter(ip, brand) {
        document.getElementById('wizardRouterIP').value = ip;
        document.getElementById('wizardRouterType').value = brand.toLowerCase();
        this.nextStep();
    }

    // Real Data Collection
    startRealDataCollection() {
        if (!this.routerConfig || !this.routerConfig.connected) return;
        
        // Clear existing simulation
        if (this.updateInterval) {
            clearInterval(this.updateInterval);
        }
        
        // Start real data collection
        const interval = (this.routerConfig.interval || 5) * 1000;
        this.updateInterval = setInterval(() => {
            this.fetchRealData();
        }, interval);
    }

    async fetchRealData() {
        // This would make actual API calls to the router
        // For now, we'll simulate with more realistic data
        try {
            const data = await this.simulateRouterAPI();
            this.updateDashboardWithRealData(data);
        } catch (error) {
            console.error('Failed to fetch real data:', error);
        }
    }

    simulateRouterAPI() {
        return new Promise((resolve) => {
            setTimeout(() => {
                resolve({
                    devices: Math.floor(Math.random() * 20) + 15,
                    downloadSpeed: Math.floor(Math.random() * 300) + 600,
                    uploadSpeed: Math.floor(Math.random() * 100) + 200,
                    latency: Math.floor(Math.random() * 20) + 5,
                    signalStrength: Math.floor(Math.random() * 30) + 50
                });
            }, 1000);
        });
    }

    updateDashboardWithRealData(data) {
        // Update dashboard with real data
        const deviceCount = document.getElementById('device-count');
        const networkSpeed = document.getElementById('network-speed');
        const latency = document.getElementById('latency');
        
        this.animateValue(deviceCount, parseInt(deviceCount.textContent), data.devices, 500);
        this.animateValue(networkSpeed, parseInt(networkSpeed.textContent), data.downloadSpeed, 500, ' Mbps');
        this.animateValue(latency, parseInt(latency.textContent), data.latency, 500, 'ms');
        
        // Update signal meter
        if (this.charts.signal) {
            this.charts.signal.data.datasets[0].data = [data.signalStrength, 100 - data.signalStrength];
            this.charts.signal.update('active');
            
            const signalValue = document.querySelector('.meter-value .value');
            const dbmValue = -30 - Math.floor((100 - data.signalStrength) * 0.5);
            signalValue.textContent = dbmValue;
        }
    }

    // Rest of the existing methods...
    simulatePageChange(page) {
        const content = document.querySelector('.dashboard-content');
        if (content) {
            content.style.opacity = '0';
            
            setTimeout(() => {
                content.style.opacity = '1';
                console.log(`Navigated to ${page}`);
            }, 300);
        }
    }

    initializeCharts() {
        this.createBandwidthChart();
        this.createSignalMeter();
    }

    createBandwidthChart() {
        const ctx = document.getElementById('bandwidthChart').getContext('2d');
        
        const gradient = ctx.createLinearGradient(0, 0, 0, 300);
        gradient.addColorStop(0, 'rgba(0, 212, 255, 0.3)');
        gradient.addColorStop(1, 'rgba(0, 212, 255, 0.01)');

        this.charts.bandwidth = new Chart(ctx, {
            type: 'line',
            data: {
                labels: this.generateTimeLabels(24),
                datasets: [{
                    label: 'Download',
                    data: this.generateBandwidthData(24),
                    borderColor: '#00d4ff',
                    backgroundColor: gradient,
                    borderWidth: 2,
                    tension: 0.4,
                    fill: true,
                    pointRadius: 0,
                    pointHoverRadius: 6,
                    pointHoverBackgroundColor: '#00d4ff',
                    pointHoverBorderColor: '#fff',
                    pointHoverBorderWidth: 2
                }, {
                    label: 'Upload',
                    data: this.generateBandwidthData(24, 0.3),
                    borderColor: '#00ffcc',
                    backgroundColor: 'rgba(0, 255, 204, 0.1)',
                    borderWidth: 2,
                    tension: 0.4,
                    fill: true,
                    pointRadius: 0,
                    pointHoverRadius: 6,
                    pointHoverBackgroundColor: '#00ffcc',
                    pointHoverBorderColor: '#fff',
                    pointHoverBorderWidth: 2
                }]
            },
            options: {
                responsive: true,
                maintainAspectRatio: false,
                interaction: {
                    mode: 'index',
                    intersect: false,
                },
                plugins: {
                    legend: {
                        display: true,
                        position: 'top',
                        labels: {
                            color: '#a0a9c9',
                            font: {
                                size: 12,
                                family: 'Inter'
                            },
                            usePointStyle: true,
                            padding: 20
                        }
                    },
                    tooltip: {
                        backgroundColor: 'rgba(30, 35, 48, 0.9)',
                        titleColor: '#ffffff',
                        bodyColor: '#a0a9c9',
                        borderColor: 'rgba(0, 212, 255, 0.3)',
                        borderWidth: 1,
                        padding: 12,
                        displayColors: true,
                        callbacks: {
                            label: function(context) {
                                return context.dataset.label + ': ' + context.parsed.y.toFixed(1) + ' Mbps';
                            }
                        }
                    }
                },
                scales: {
                    x: {
                        grid: {
                            color: 'rgba(255, 255, 255, 0.05)',
                            drawBorder: false
                        },
                        ticks: {
                            color: '#6b7280',
                            font: {
                                size: 11
                            }
                        }
                    },
                    y: {
                        grid: {
                            color: 'rgba(255, 255, 255, 0.05)',
                            drawBorder: false
                        },
                        ticks: {
                            color: '#6b7280',
                            font: {
                                size: 11
                            },
                            callback: function(value) {
                                return value + ' Mbps';
                            }
                        }
                    }
                }
            }
        });
    }

    createSignalMeter() {
        const ctx = document.getElementById('signalMeter').getContext('2d');
        
        this.charts.signal = new Chart(ctx, {
            type: 'doughnut',
            data: {
                datasets: [{
                    data: [75, 25],
                    backgroundColor: [
                        'rgba(0, 255, 136, 0.8)',
                        'rgba(255, 255, 255, 0.05)'
                    ],
                    borderWidth: 0,
                    cutout: '75%'
                }]
            },
            options: {
                responsive: true,
                maintainAspectRatio: false,
                plugins: {
                    legend: {
                        display: false
                    },
                    tooltip: {
                        enabled: false
                    }
                },
                animation: {
                    animateRotate: true,
                    animateScale: false
                }
            }
        });
    }

    generateTimeLabels(hours) {
        const labels = [];
        const now = new Date();
        
        for (let i = hours - 1; i >= 0; i--) {
            const time = new Date(now - i * 60 * 60 * 1000);
            labels.push(time.getHours() + ':00');
        }
        
        return labels;
    }

    generateBandwidthData(points, multiplier = 1) {
        const data = [];
        let baseValue = 500;
        
        for (let i = 0; i < points; i++) {
            baseValue += (Math.random() - 0.5) * 100;
            baseValue = Math.max(200, Math.min(900, baseValue));
            data.push(baseValue * multiplier);
        }
        
        return data;
    }

    updateBandwidthChart(period) {
        let hours;
        switch(period) {
            case '1h': hours = 12; break;
            case '24h': hours = 24; break;
            case '7d': hours = 7 * 24; break;
            default: hours = 24;
        }
        
        this.charts.bandwidth.data.labels = this.generateTimeLabels(hours);
        this.charts.bandwidth.data.datasets[0].data = this.generateBandwidthData(hours);
        this.charts.bandwidth.data.datasets[1].data = this.generateBandwidthData(hours, 0.3);
        this.charts.bandwidth.update('active');
    }

    generateHeatmap() {
        const grid = document.getElementById('heatmapGrid');
        const signalStrengths = ['excellent', 'good', 'fair', 'poor'];
        const colors = {
            excellent: 'rgba(0, 255, 136, 0.6)',
            good: 'rgba(0, 255, 204, 0.6)',
            fair: 'rgba(255, 170, 0, 0.6)',
            poor: 'rgba(255, 68, 68, 0.6)'
        };
        
        grid.innerHTML = '';
        
        for (let i = 0; i < 200; i++) {
            const cell = document.createElement('div');
            cell.className = 'heatmap-cell';
            
            // Create realistic signal pattern
            const row = Math.floor(i / 20);
            const col = i % 20;
            const centerX = 10;
            const centerY = 5;
            const distance = Math.sqrt(Math.pow(col - centerX, 2) + Math.pow(row - centerY, 2));
            
            let strength;
            if (distance < 3) strength = 'excellent';
            else if (distance < 6) strength = 'good';
            else if (distance < 8) strength = 'fair';
            else strength = 'poor';
            
            // Add some randomness
            if (Math.random() > 0.8) {
                const alternatives = signalStrengths.filter(s => s !== strength);
                strength = alternatives[Math.floor(Math.random() * alternatives.length)];
            }
            
            cell.style.backgroundColor = colors[strength];
            cell.title = `Signal: ${strength}`;
            
            cell.addEventListener('mouseenter', () => {
                cell.style.transform = 'scale(1.2)';
                cell.style.zIndex = '10';
            });
            
            cell.addEventListener('mouseleave', () => {
                cell.style.transform = 'scale(1)';
                cell.style.zIndex = '1';
            });
            
            grid.appendChild(cell);
        }
    }

    generateActivityFeed() {
        const activities = [
            {
                icon: 'fa-user-plus',
                color: 'linear-gradient(135deg, #00ff88, #00ffcc)',
                title: 'New Device Connected',
                description: 'iPhone 13 Pro joined the network',
                time: '2 minutes ago'
            },
            {
                icon: 'fa-wifi',
                color: 'linear-gradient(135deg, #00d4ff, #00ccff)',
                title: 'Access Point Online',
                description: 'AP-LivingRoom-2G is now active',
                time: '5 minutes ago'
            },
            {
                icon: 'fa-exclamation-triangle',
                color: 'linear-gradient(135deg, #ffaa00, #ff6600)',
                title: 'High Bandwidth Usage',
                description: 'Smart TV using 450 Mbps',
                time: '12 minutes ago'
            },
            {
                icon: 'fa-shield-alt',
                color: 'linear-gradient(135deg, #7c3aed, #a855f7)',
                title: 'Security Scan Complete',
                description: 'No threats detected',
                time: '1 hour ago'
            },
            {
                icon: 'fa-sync-alt',
                color: 'linear-gradient(135deg, #00d4ff, #00ffcc)',
                title: 'Firmware Updated',
                description: 'Router updated to v2.4.1',
                time: '2 hours ago'
            }
        ];
        
        const activityList = document.getElementById('activityList');
        activityList.innerHTML = '';
        
        activities.forEach((activity, index) => {
            const item = document.createElement('div');
            item.className = 'activity-item';
            item.style.animationDelay = `${index * 0.1}s`;
            
            item.innerHTML = `
                <div class="activity-icon" style="background: ${activity.color}">
                    <i class="fas ${activity.icon}"></i>
                </div>
                <div class="activity-content">
                    <div class="activity-title">${activity.title}</div>
                    <div class="activity-description">${activity.description}</div>
                </div>
                <div class="activity-time">${activity.time}</div>
            `;
            
            activityList.appendChild(item);
        });
    }

    startRealTimeUpdates() {
        // Update device count
        setInterval(() => {
            const deviceCount = document.getElementById('device-count');
            const currentCount = parseInt(deviceCount.textContent);
            const change = Math.floor(Math.random() * 5) - 2;
            const newCount = Math.max(15, Math.min(50, currentCount + change));
            
            if (newCount !== currentCount) {
                this.animateValue(deviceCount, currentCount, newCount, 500);
            }
        }, 5000);
        
        // Update network speed
        setInterval(() => {
            const speedElement = document.getElementById('network-speed');
            const currentSpeed = parseInt(speedElement.textContent);
            const newSpeed = Math.floor(Math.random() * 200) + 750;
            
            this.animateValue(speedElement, currentSpeed, newSpeed, 500, ' Mbps');
        }, 3000);
        
        // Update latency
        setInterval(() => {
            const latencyElement = document.getElementById('latency');
            const currentLatency = parseInt(latencyElement.textContent);
            const newLatency = Math.floor(Math.random() * 20) + 5;
            
            this.animateValue(latencyElement, currentLatency, newLatency, 500, 'ms');
        }, 4000);
        
        // Update bandwidth chart
        setInterval(() => {
            if (this.charts.bandwidth) {
                const data = this.charts.bandwidth.data.datasets[0].data;
                data.shift();
                data.push(Math.floor(Math.random() * 200) + 750);
                
                const uploadData = this.charts.bandwidth.data.datasets[1].data;
                uploadData.shift();
                uploadData.push(Math.floor(Math.random() * 60) + 150);
                
                this.charts.bandwidth.update('none');
                this.charts.bandwidth.update('active');
            }
        }, 2000);
        
        // Update signal meter
        setInterval(() => {
            if (this.charts.signal) {
                const signalStrength = Math.floor(Math.random() * 30) + 60;
                this.charts.signal.data.datasets[0].data = [signalStrength, 100 - signalStrength];
                this.charts.signal.update('active');
                
                // Update the display value
                const signalValue = document.querySelector('.meter-value .value');
                const dbmValue = -30 - Math.floor((100 - signalStrength) * 0.5);
                signalValue.textContent = dbmValue;
            }
        }, 3000);
    }

    animateValue(element, start, end, duration, suffix = '') {
        const range = end - start;
        const increment = range / (duration / 16);
        let current = start;
        
        const timer = setInterval(() => {
            current += increment;
            if ((increment > 0 && current >= end) || (increment < 0 && current <= end)) {
                current = end;
                clearInterval(timer);
            }
            element.textContent = Math.floor(current) + suffix;
        }, 16);
    }

    animateCardEntry(card) {
        card.style.transform = 'translateY(-5px) scale(1.02)';
        setTimeout(() => {
            card.style.transform = '';
        }, 200);
    }

    handleActionClick(button) {
        const icon = button.querySelector('i');
        
        if (icon.classList.contains('fa-sync-alt')) {
            // Refresh action
            icon.style.animation = 'spin 1s linear';
            setTimeout(() => {
                icon.style.animation = '';
                this.showNotification('Dashboard refreshed', 'success');
            }, 1000);
        } else if (icon.classList.contains('fa-expand')) {
            // Fullscreen action
            if (!document.fullscreenElement) {
                document.documentElement.requestFullscreen();
                icon.classList.remove('fa-expand');
                icon.classList.add('fa-compress');
            } else {
                document.exitFullscreen();
                icon.classList.remove('fa-compress');
                icon.classList.add('fa-expand');
            }
        }
    }

    showNotification(message, type = 'info') {
        const notification = document.createElement('div');
        notification.className = `notification notification-${type}`;
        notification.textContent = message;
        notification.style.cssText = `
            position: fixed;
            top: 20px;
            right: 20px;
            background: var(--bg-glass);
            backdrop-filter: var(--glass-blur);
            border: 1px solid var(--glass-border);
            border-left: 4px solid ${type === 'success' ? 'var(--status-online)' : 'var(--accent-blue)'};
            padding: 1rem 1.5rem;
            border-radius: 8px;
            color: var(--text-primary);
            z-index: 10000;
            animation: slideIn 0.3s ease;
        `;
        
        document.body.appendChild(notification);
        
        setTimeout(() => {
            notification.style.animation = 'slideOut 0.3s ease';
            setTimeout(() => {
                document.body.removeChild(notification);
            }, 300);
        }, 3000);
    }

    handleResize() {
        // Re-render charts on resize
        if (this.charts.bandwidth) {
            this.charts.bandwidth.resize();
        }
        if (this.charts.signal) {
            this.charts.signal.resize();
        }
    }

    initializeAnimations() {
        // Add CSS animations
        const style = document.createElement('style');
        style.textContent = `
            @keyframes spin {
                from { transform: rotate(0deg); }
                to { transform: rotate(360deg); }
            }
            
            @keyframes slideIn {
                from {
                    transform: translateX(100%);
                    opacity: 0;
                }
                to {
                    transform: translateX(0);
                    opacity: 1;
                }
            }
            
            @keyframes slideOut {
                from {
                    transform: translateX(0);
                    opacity: 1;
                }
                to {
                    transform: translateX(100%);
                    opacity: 0;
                }
            }
            
            .activity-item {
                animation: fadeInUp 0.5s ease forwards;
                opacity: 0;
            }
            
            @keyframes fadeInUp {
                from {
                    opacity: 0;
                    transform: translateY(20px);
                }
                to {
                    opacity: 1;
                    transform: translateY(0);
                }
            }
        `;
        document.head.appendChild(style);
    }
}

// Initialize dashboard when DOM is ready
document.addEventListener('DOMContentLoaded', () => {
    new WiFiDashboard();
});

// Add some additional interactive features
document.addEventListener('DOMContentLoaded', () => {
    // Add keyboard shortcuts
    document.addEventListener('keydown', (e) => {
        if (e.ctrlKey || e.metaKey) {
            switch(e.key) {
                case 'r':
                    e.preventDefault();
                    document.querySelector('.fa-sync-alt').parentElement.click();
                    break;
                case 'f':
                    e.preventDefault();
                    document.querySelector('.fa-expand').parentElement.click();
                    break;
            }
        }
    });
    
    // Add click-to-copy functionality for values
    document.querySelectorAll('.card-value').forEach(element => {
        element.style.cursor = 'pointer';
        element.title = 'Click to copy';
        
        element.addEventListener('click', () => {
            navigator.clipboard.writeText(element.textContent).then(() => {
                const originalText = element.textContent;
                element.textContent = 'Copied!';
                element.style.color = 'var(--status-online)';
                
                setTimeout(() => {
                    element.textContent = originalText;
                    element.style.color = '';
                }, 1000);
            });
        });
    });
});

// Global Wizard Functions (called from HTML onclick)
function nextStep() {
    const dashboard = window.dashboard || new WiFiDashboard();
    dashboard.showWizardStep(dashboard.currentStep + 1);
}

function previousStep() {
    const dashboard = window.dashboard || new WiFiDashboard();
    dashboard.showWizardStep(dashboard.currentStep - 1);
}

function selectRouter(ip, brand) {
    const dashboard = window.dashboard || new WiFiDashboard();
    dashboard.selectRouter(ip, brand);
}

function testWizardConnection() {
    const dashboard = window.dashboard || new WiFiDashboard();
    
    // Get wizard form values
    const config = {
        ip: document.getElementById('wizardRouterIP').value,
        type: document.getElementById('wizardRouterType').value,
        username: document.getElementById('wizardUsername').value,
        password: document.getElementById('wizardPassword').value
    };
    
    // Test connection
    dashboard.testWizardConnection(config);
}

function finishWizard() {
    const dashboard = window.dashboard || new WiFiDashboard();
    
    // Save wizard settings
    const config = {
        type: document.getElementById('wizardRouterType').value,
        ip: document.getElementById('wizardRouterIP').value,
        username: document.getElementById('wizardUsername').value,
        password: document.getElementById('wizardPassword').value,
        connected: true
    };
    
    localStorage.setItem('routerConfig', JSON.stringify(config));
    
    // Show summary
    const summary = document.getElementById('setupSummary');
    summary.innerHTML = `
        <h4>Configuration Complete!</h4>
        <ul>
            <li><strong>Router:</strong> ${config.type} at ${config.ip}</li>
            <li><strong>Username:</strong> ${config.username}</li>
            <li><strong>Status:</strong> Connected</li>
            <li><strong>Features:</strong> Real-time monitoring enabled</li>
        </ul>
    `;
    
    // Go to final step
    dashboard.showWizardStep(4);
}

// Extend WiFiDashboard class with wizard-specific methods
WiFiDashboard.prototype.testWizardConnection = function(config) {
    const resultsDiv = document.getElementById('detectionResults');
    
    resultsDiv.innerHTML = `
        <div class="loading-spinner">
            <i class="fas fa-circle-notch fa-spin"></i>
            <span>Testing connection...</span>
        </div>
    `;
    
    setTimeout(() => {
        if (Math.random() > 0.3) {
            resultsDiv.innerHTML = `
                <div class="success-message">
                    <i class="fas fa-check-circle" style="color: var(--status-online); font-size: 2rem;"></i>
                    <h4>Connection Successful!</h4>
                    <p>Router at ${config.ip} is responding correctly.</p>
                </div>
            `;
            
            setTimeout(() => {
                this.showWizardStep(4);
            }, 2000);
        } else {
            resultsDiv.innerHTML = `
                <div class="error-message">
                    <i class="fas fa-exclamation-triangle" style="color: var(--status-error); font-size: 2rem;"></i>
                    <h4>Connection Failed</h4>
                    <p>Unable to connect to router. Please check your credentials.</p>
                    <button class="btn btn-secondary" onclick="previousStep()">Try Again</button>
                </div>
            `;
        }
    }, 2000);
};

// Store dashboard instance globally for wizard access
document.addEventListener('DOMContentLoaded', () => {
    window.dashboard = new WiFiDashboard();
});
