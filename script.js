document.addEventListener('DOMContentLoaded', function() {

    const todoInput = document.getElementById('todo-input');
    const addBtn = document.getElementById('add-btn');
    const searchInput = document.getElementById('search-input');
    const searchBtn = document.getElementById('search-btn');
    const todoList = document.getElementById('todo-list');
    const taskCount = document.getElementById('task-count');

    const themeBtn = document.getElementById('theme-btn');
    const filterAll = document.getElementById('filter-all');
    const filterCompleted = document.getElementById('filter-completed');
    const filterIncompleted = document.getElementById('filter-incompleted');
    
    let todos = JSON.parse(localStorage.getItem('todos')) || [];
    let currentFilter = 'all';
    let darkMode = false;
    
     
    renderTodos();
    updateTaskCount();
    loadTheme();
    setFilter('all');

     
 
    addBtn.addEventListener('click', addTodo);
    todoInput.addEventListener('keypress', function(e) {
        if (e.key === 'Enter') addTodo();
    });
    
    searchBtn.addEventListener('click', searchTodos);
    searchInput.addEventListener('keypress', function(e) {
        if (e.key === 'Enter') searchTodos();
    });

    themeBtn.addEventListener('click', toggleTheme);
    filterAll.addEventListener('click', () => setFilter('all'));
    filterCompleted.addEventListener('click', () => setFilter('completed'));
    filterIncompleted.addEventListener('click', () => setFilter('incompleted'));
     

    function addTodo() {
        const text = todoInput.value.trim();
        if (text) {
            const newTodo = {
                id: Date.now(),
                text,
                completed: false,
                date: formatDate(new Date())  

            };
            
            todos.push(newTodo);
            saveTodos();
            renderTodos();
            updateTaskCount();
            todoInput.value = '';
        }
    }
    
    function renderTodos(todosToRender = getFilteredTodos()) {
    todoList.innerHTML = '';
    
      todosToRender.forEach(todo => {
        const li = document.createElement('li');
        li.className = 'todo-item';
        li.dataset.id = todo.id;
        
        li.innerHTML = `
            <button class="complete-btn">${todo.completed ? 'Undo' : 'Complete'}</button>
            <span class="todo-text ${todo.completed ? 'completed' : ''}">${todo.text}</span>
            <span class="todo-date">${todo.date}</span>
           
            <div class="actions">
                <button class="edit-btn">Edit</button>
                <button class="delete-btn">Delete</button>
            </div>
        `;
        
        todoList.appendChild(li);
    });
    
     document.querySelectorAll('.complete-btn').forEach(btn => {
        btn.addEventListener('click', toggleComplete);
    });
    
    document.querySelectorAll('.edit-btn').forEach(btn => {
        btn.addEventListener('click', editTodo);
    });
    
    document.querySelectorAll('.delete-btn').forEach(btn => {
        btn.addEventListener('click', deleteTodo);
    });
}
    
    function editTodo(e) {
        const li = e.target.closest('.todo-item');
        const id = parseInt(li.dataset.id);
        const todo = todos.find(t => t.id === id);
        
        if (todo) {
            const textSpan = li.querySelector('.todo-text');
            const currentText = todo.text;
            
            const input = document.createElement('input');
            input.type = 'text';
            input.value = currentText;
            
            textSpan.replaceWith(input);
            input.focus();
            
            const saveEdit = () => {
                const newText = input.value.trim();
                if (newText && newText !== currentText) {
                    todo.text = newText;
                    saveTodos();
                }
                renderTodos();
                updateTaskCount();
            };
            
            input.addEventListener('blur', saveEdit);
            input.addEventListener('keypress', function(e) {
                if (e.key === 'Enter') saveEdit();
            });
        }
    }
    
    function deleteTodo(e) {
        const id = parseInt(e.target.closest('.todo-item').dataset.id);
        todos = todos.filter(t => t.id !== id);
        saveTodos();
        renderTodos();
        updateTaskCount();
    }

    function getFilteredTodos() {
        return todos.filter(todo => {
            if (currentFilter === 'completed') return todo.completed;
            if (currentFilter === 'incompleted') return !todo.completed;
            return true;
        });
    }
    function searchTodos() {
        const searchTerm = searchInput.value.trim().toLowerCase();
        
        if (searchTerm) {
             const filteredByStatus = todos.filter(todo => {
                if (currentFilter === 'completed') return todo.completed;
                if (currentFilter === 'incompleted') return !todo.completed;
                return true; 
            });
            
             const filteredTodos = filteredByStatus.filter(todo => 
                todo.text.toLowerCase().includes(searchTerm)
            );
            
            renderTodos(filteredTodos);
        } else {
             renderTodos();
        }
    }
    
    function saveTodos() {
        localStorage.setItem('todos', JSON.stringify(todos));
    }
    
    function updateTaskCount() {
        const total = todos.length;
        const completed = todos.filter(t => t.completed).length;
        taskCount.textContent = `${completed} out of ${total}`;
    }
     

    function setFilter(filter) {
        currentFilter = filter.toLowerCase();
        
         document.querySelectorAll('.filters button').forEach(btn => {
            btn.classList.remove('active');
        });
        
         const activeButton = document.getElementById(`filter-${currentFilter}`);
        if (activeButton) {
            activeButton.classList.add('active');
        }
        
        renderTodos();
    }
    function formatDate(date) {
        const day = date.getDate().toString().padStart(2, '0');
        const month = (date.getMonth() + 1).toString().padStart(2, '0');
        const year = date.getFullYear().toString().slice(-2) ;
        return `${day}/${month}/${year}`;
    }
    
    function toggleComplete(e) {
        const id = parseInt(e.target.closest('.todo-item').dataset.id);
        const todo = todos.find(t => t.id === id);
        
        if (todo) {
            todo.completed = !todo.completed;
            saveTodos();
            renderTodos();
            updateTaskCount();
        }
    }



    function toggleTheme() {
        darkMode = !darkMode;
        document.body.classList.toggle('dark-mode');
        themeBtn.textContent = darkMode ? '☀️ Light Mode' : '🌙 Dark Mode';
        localStorage.setItem('darkMode', darkMode);
    }
    
    function loadTheme() {
        darkMode = localStorage.getItem('darkMode') === 'true';
        if (darkMode) {
            document.body.classList.add('dark-mode');
            themeBtn.textContent = '☀️ Light Mode';
        }
    }
});