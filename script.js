// 待办事项应用

// 全局变量
let todos = [];

// Three.js 变量
let scene, camera, renderer, particles, panels;

// DOM 元素
const todoInput = document.getElementById('todoInput');
const addTodoButton = document.getElementById('addTodoButton');
const todoItems = document.getElementById('todoItems');
const errorMessage = document.getElementById('errorMessage');

// 初始化应用
function initApp() {
    // 初始化Three.js场景
    initThreeJS();
    // 从本地存储加载待办事项
    loadTodos();
    // 渲染待办列表
    renderTodos();
    // 添加事件监听器
    addEventListeners();
}

// 添加事件监听器
function addEventListeners() {
    // 添加待办按钮点击事件
    addTodoButton.addEventListener('click', addTodo);
    // 输入框回车事件
    todoInput.addEventListener('keypress', (e) => {
        if (e.key === 'Enter') {
            addTodo();
        }
    });
}

// 添加待办事项
function addTodo() {
    const todoText = todoInput.value.trim();
    
    if (!todoText) {
        // 输入为空，显示错误提示
        todoInput.classList.add('error');
        errorMessage.textContent = '请输入待办内容';
        errorMessage.classList.add('show');
        setTimeout(() => {
            todoInput.classList.remove('error');
            errorMessage.classList.remove('show');
        }, 1000);
        return;
    }
    
    // 创建待办对象
    const todo = {
        id: Date.now(),
        text: todoText,
        completed: false,
        createdAt: new Date().toLocaleString('zh-CN', {
            year: 'numeric',
            month: '2-digit',
            day: '2-digit',
            hour: '2-digit',
            minute: '2-digit'
        })
    };
    
    // 添加到数组
    todos.push(todo);
    // 保存到本地存储
    saveTodos();
    // 渲染待办列表
    renderTodos();
    // 清空输入框
    todoInput.value = '';
}

// 渲染待办列表
function renderTodos() {
    todoItems.innerHTML = '';
    
    todos.forEach(todo => {
        const todoItem = document.createElement('div');
        todoItem.className = `todo-item ${todo.completed ? 'completed' : ''}`;
        todoItem.innerHTML = `
            <input type="checkbox" class="todo-checkbox" ${todo.completed ? 'checked' : ''} data-id="${todo.id}">
            <div class="todo-content">
                <div class="todo-text">${todo.text}</div>
                <div class="todo-time">${todo.createdAt}</div>
            </div>
            <div class="todo-actions">
                <button class="todo-button delete" data-id="${todo.id}">
                    <i class="fas fa-trash"></i>
                </button>
            </div>
        `;
        todoItems.appendChild(todoItem);
    });
    
    // 添加事件监听器到新创建的元素
    addTodoItemListeners();
}

// 为待办项添加事件监听器
function addTodoItemListeners() {
    // 复选框事件
    document.querySelectorAll('.todo-checkbox').forEach(checkbox => {
        checkbox.addEventListener('change', toggleTodo);
    });
    
    // 删除按钮事件
    document.querySelectorAll('.todo-button.delete').forEach(button => {
        button.addEventListener('click', deleteTodo);
    });
}

// 切换待办完成状态
function toggleTodo(e) {
    const todoId = parseInt(e.target.dataset.id);
    const todo = todos.find(t => t.id === todoId);
    if (todo) {
        todo.completed = !todo.completed;
        saveTodos();
        renderTodos();
    }
}

// 删除待办事项
function deleteTodo(e) {
    const todoId = parseInt(e.currentTarget.dataset.id);
    todos = todos.filter(t => t.id !== todoId);
    saveTodos();
    renderTodos();
}

// 保存待办事项到本地存储
function saveTodos() {
    localStorage.setItem('todos', JSON.stringify(todos));
}

// 从本地存储加载待办事项
function loadTodos() {
    const savedTodos = localStorage.getItem('todos');
    if (savedTodos) {
        todos = JSON.parse(savedTodos);
    }
}

// 初始化Three.js场景
function initThreeJS() {
    // 创建场景
    scene = new THREE.Scene();
    
    // 创建相机
    camera = new THREE.PerspectiveCamera(75, window.innerWidth / window.innerHeight, 0.1, 1000);
    camera.position.z = 5;
    
    // 创建渲染器
    renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true });
    renderer.setSize(window.innerWidth, window.innerHeight);
    renderer.setClearColor(0x000000, 0);
    document.getElementById('three-container').appendChild(renderer.domElement);
    
    // 创建粒子系统
    createParticles();
    
    // 创建漂浮的3D面板
    createPanels();
    
    // 添加动画循环
    animate();
    
    // 监听窗口大小变化
    window.addEventListener('resize', onWindowResize);
}

// 创建粒子系统
function createParticles() {
    const particleGeometry = new THREE.BufferGeometry();
    const particleCount = 1000;
    
    const positions = new Float32Array(particleCount * 3);
    const colors = new Float32Array(particleCount * 3);
    
    for (let i = 0; i < particleCount * 3; i += 3) {
        // 位置
        positions[i] = (Math.random() - 0.5) * 20;
        positions[i + 1] = (Math.random() - 0.5) * 20;
        positions[i + 2] = (Math.random() - 0.5) * 20;
        
        // 颜色 - 蓝色系
        colors[i] = 0.3 + Math.random() * 0.2;
        colors[i + 1] = 0.5 + Math.random() * 0.3;
        colors[i + 2] = 0.8 + Math.random() * 0.2;
    }
    
    particleGeometry.setAttribute('position', new THREE.BufferAttribute(positions, 3));
    particleGeometry.setAttribute('color', new THREE.BufferAttribute(colors, 3));
    
    const particleMaterial = new THREE.PointsMaterial({
        size: 0.05,
        vertexColors: true,
        transparent: true,
        opacity: 0.8
    });
    
    particles = new THREE.Points(particleGeometry, particleMaterial);
    scene.add(particles);
}

// 创建漂浮的3D面板
function createPanels() {
    panels = [];
    const panelCount = 5;
    
    for (let i = 0; i < panelCount; i++) {
        const geometry = new THREE.PlaneGeometry(2, 1.5);
        const material = new THREE.MeshBasicMaterial({
            color: new THREE.Color(0x3498db).multiplyScalar(0.8 + Math.random() * 0.2),
            transparent: true,
            opacity: 0.1 + Math.random() * 0.15,
            side: THREE.DoubleSide
        });
        
        const panel = new THREE.Mesh(geometry, material);
        
        // 随机位置
        panel.position.x = (Math.random() - 0.5) * 10;
        panel.position.y = (Math.random() - 0.5) * 10;
        panel.position.z = (Math.random() - 0.5) * 5;
        
        // 随机旋转
        panel.rotation.x = Math.random() * Math.PI;
        panel.rotation.y = Math.random() * Math.PI;
        panel.rotation.z = Math.random() * Math.PI;
        
        // 存储面板信息
        panels.push({
            mesh: panel,
            speed: 0.005 + Math.random() * 0.005
        });
        
        scene.add(panel);
    }
}

// 动画循环
function animate() {
    requestAnimationFrame(animate);
    
    // 旋转粒子系统
    if (particles) {
        particles.rotation.x += 0.001;
        particles.rotation.y += 0.002;
    }
    
    // 移动和旋转面板
    if (panels) {
        panels.forEach(panelInfo => {
            const panel = panelInfo.mesh;
            const speed = panelInfo.speed;
            
            // 漂浮效果
            panel.position.y += Math.sin(Date.now() * speed) * 0.01;
            panel.position.x += Math.cos(Date.now() * speed * 0.8) * 0.005;
            
            // 旋转效果
            panel.rotation.x += speed * 0.5;
            panel.rotation.y += speed * 0.8;
        });
    }
    
    renderer.render(scene, camera);
}

// 窗口大小变化处理
function onWindowResize() {
    camera.aspect = window.innerWidth / window.innerHeight;
    camera.updateProjectionMatrix();
    renderer.setSize(window.innerWidth, window.innerHeight);
}

// 初始化应用
initApp();