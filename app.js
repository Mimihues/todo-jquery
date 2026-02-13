// Variables globales
let todos = JSON.parse(localStorage.getItem('todos')) || []; // EXTRA: Cargar de LocalStorage
let nextId = todos.length > 0 ? Math.max(...todos.map(t => t.id)) + 1 : 1;
let currentFilter = 'all';
let searchQuery = '';

// Función para añadir una tarea
function addTodo(text) {
    if (text === '') {
        alert("¡La tarea no puede estar vacía!");
        return;
    }

    const todo = {
        id: nextId++,
        text: text,
        completed: false
    };

    todos.push(todo);
    saveAndRender(); // Guarda en LocalStorage y Renderiza

    // Limpia el input usando jQuery
    $('#todoInput').val('');

    // EJERCICIO 5: Efecto fadeIn al añadir
    $('#todoList li:last-child').hide().fadeIn(400);
}

// Función para renderizar
function renderTodos() {
    const filteredTodos = getFilteredTodos();
    $('#todoList').empty();

    filteredTodos.forEach(todo => {
        const li = $('<li>').addClass('todo-item').attr('data-id', todo.id);
        if (todo.completed) li.addClass('completed');

        const checkbox = $('<input>').attr('type', 'checkbox').addClass('todo-checkbox').prop('checked', todo.completed);
        const span = $('<span>').addClass('todo-text').text(todo.text);
        const deleteBtn = $('<button>').addClass('delete-btn').text('Eliminar');

        li.append(checkbox, span, deleteBtn);
        $('#todoList').append(li);
    });

    updateStats();
}

// Filtrado de tareas (Ejercicio 2 + Extra Búsqueda)
function getFilteredTodos() {
    let list = todos;
    
    // Filtro por estado
    if (currentFilter === 'active') list = todos.filter(t => !t.completed);
    if (currentFilter === 'completed') list = todos.filter(t => t.completed);

    // EXTRA: Filtro por búsqueda
    if (searchQuery !== '') {
        list = list.filter(t => t.text.toLowerCase().includes(searchQuery.toLowerCase()));
    }
    
    return list;
}

// Actualizar estadísticas (Ejercicio 2 + Extra Animación)
function updateStats() {
    const active = todos.filter(t => !t.completed).length;
    // EXTRA: Animación al cambiar el número
    $('#stats').fadeOut(100, function() {
        $(this).text(active + ' tareas pendientes').fadeIn(100);
    });
}

// EXTRA: Guardar en LocalStorage
function saveAndRender() {
    localStorage.setItem('todos', JSON.stringify(todos));
    renderTodos();
}

$(document).ready(function() {
    renderTodos(); // Carga inicial

    // Eventos básicos
    $('#addBtn').click(() => addTodo($('#todoInput').val().trim()));
    
    $('#todoInput').keypress(function(e) {
        if (e.key === 'Enter') addTodo($(this).val().trim());
    });

    // Delegación de eventos: Checkbox
    $('#todoList').on('change', '.todo-checkbox', function() {
        const id = parseInt($(this).closest('.todo-item').data('id'));
        const todo = todos.find(t => t.id === id);
        if (todo) {
            todo.completed = !todo.completed;
            saveAndRender();
        }
    });

    // Delegación: Eliminar con animación (Ejercicio 3)
    $('#todoList').on('click', '.delete-btn', function() {
        const id = parseInt($(this).closest('.todo-item').data('id'));
        const li = $(this).closest('.todo-item');
        li.addClass('removing');
        setTimeout(() => {
            todos = todos.filter(t => t.id !== id);
            saveAndRender();
        }, 300);
    });

    // Filtros
    $('.filter-btn').click(function() {
        $('.filter-btn').removeClass('active');
        $(this).addClass('active');
        currentFilter = $(this).data('filter');
        renderTodos();
    });

    // Limpiar completadas con animación (Ejercicio 5)
    $('#clearBtn').click(function() {
        const $completed = $('.todo-item.completed');
        $completed.fadeOut(300, function() {
            todos = todos.filter(t => !t.completed);
            saveAndRender();
        });
    });

    // --- EXTRAS ---

    // 1. Editar con doble click
    $('#todoList').on('dblclick', '.todo-text', function() {
        const id = $(this).closest('.todo-item').data('id');
        const currentText = $(this).text();
        const input = $('<input type="text" class="edit-input">').val(currentText);
        
        $(this).replaceWith(input);
        input.focus();

        input.on('blur keypress', function(e) {
            if (e.type === 'blur' || e.key === 'Enter') {
                const newText = $(this).val().trim();
                if (newText) {
                    const todo = todos.find(t => t.id === id);
                    todo.text = newText;
                    saveAndRender();
                } else {
                    renderTodos();
                }
            }
        });
    });

    // 2. Búsqueda en tiempo real
    $('#searchInput').on('keyup', function() {
        searchQuery = $(this).val();
        renderTodos();
    });

    // 4. AJAX: Cargar desde JSON (Ejercicio 4)
    $('#loadBtn').click(function() {
        $(this).prop('disabled', true).text('Cargando...');
        $.ajax({
            url: 'tareas.json',
            method: 'GET',
            dataType: 'json',
            success: function(data) {
                data.forEach(todo => {
                    todo.id = nextId++;
                    todos.push(todo);
                });
                saveAndRender();
                $('#loadBtn').prop('disabled', false).text('¡Tareas cargadas!');
            },
            error: function() {
                alert('Error al cargar JSON');
                $('#loadBtn').prop('disabled', false).text('Reintentar');
            }
        });
    });

    // 5. AJAX: Cargar desde API pública (Reto Extra)
    $('#loadApiBtn').click(function() {
        $.get('https://jsonplaceholder.typicode.com/todos?_limit=5', function(data) {
            data.forEach(item => {
                todos.push({ id: nextId++, text: item.title, completed: item.completed });
            });
            saveAndRender();
        });
    });
});