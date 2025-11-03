import { CommonModule } from '@angular/common';
import { HttpClientModule } from '@angular/common/http';
import { Component, OnInit } from '@angular/core';
import { TodoForm } from './components/todo-form/todo-form';
import { TodoList } from './components/todo-list/todo-list';
import { TodoItem, TodoService } from './services/todo';

@Component({
  selector: 'app-root',
  imports: [CommonModule, HttpClientModule, TodoList, TodoForm],
  templateUrl: './app.html',
  styleUrl: './app.css'
})
export class App implements OnInit {
  todos: TodoItem[] = [];
  showForm = false;
  editingTodo: TodoItem | null = null;
  searchTerm = '';

  constructor(private todoService: TodoService) {}

  ngOnInit(): void {
    this.loadTodos();
  }

  loadTodos(): void {
    this.todoService.getTodos().subscribe({
      next: (todos) => {
        this.todos = todos;
      },
      error: (error) => {
        console.error('Error loading todos:', error);
        alert('Error cargando tareas');
      }
    });
  }

  onNewTodo(): void {
    this.editingTodo = null;
    this.showForm = true;
  }

  onEditTodo(todo: TodoItem): void {
    this.editingTodo = todo;
    this.showForm = true;
  }

  onDeleteTodo(id: number): void {
    this.todoService.deleteTodo(id).subscribe({
      next: () => {
        this.todos = this.todos.filter(t => t.id !== id);
        alert('Tarea eliminada correctamente');
      },
      error: (error) => {
        console.error('Error deleting todo:', error);
        alert('Error eliminando tarea');
      }
    });
  }

  onCompleteTodo(id: number): void {
    const todo = this.todos.find(t => t.id === id);
    if (!todo) return;

    const updatedTodo = { ...todo, isCompleted: true };
    this.todoService.updateTodo(id, updatedTodo).subscribe({
      next: () => {
        todo.isCompleted = true;
        alert('Tarea completada con éxito');
      },
      error: (error) => {
        console.error('Error completing todo:', error);
        alert('Error completando tarea');
      }
    });
  }

  onSaveTodo(todoData: Partial<TodoItem>): void {
    if (this.editingTodo) {
      // Update existing todo
      this.todoService.updateTodo(this.editingTodo.id, todoData).subscribe({
        next: () => {
          this.loadTodos();
          this.showForm = false;
        },
        error: (error) => {
          console.error('Error updating todo:', error);
          alert('Error actualizando tarea');
        }
      });
    } else {
      // Create new todo
      this.todoService.createTodo(todoData as Omit<TodoItem, 'id'>).subscribe({
        next: () => {
          this.loadTodos();
          this.showForm = false;
        },
        error: (error) => {
          console.error('Error creating todo:', error);
          alert('Error creando tarea');
        }
      });
    }
  }

  onCancelForm(): void {
    this.showForm = false;
    this.editingTodo = null;
  }

  onSearch(event: Event): void {
    const target = event.target as HTMLInputElement;
    this.searchTerm = target.value.toLowerCase().trim();
  }

  onClearSearch(): void {
    this.searchTerm = '';
    const searchInput = document.getElementById('buscarTarea') as HTMLInputElement;
    if (searchInput) searchInput.value = '';
  }

  get filteredTodos(): TodoItem[] {
    if (!this.searchTerm) return this.todos;
    return this.todos.filter(todo =>
      todo.title.toLowerCase().includes(this.searchTerm) ||
      (todo.description && todo.description.toLowerCase().includes(this.searchTerm))
    );
  }
}
