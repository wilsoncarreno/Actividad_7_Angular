import { CommonModule } from '@angular/common';
import { Component, EventEmitter, Input, OnInit, Output } from '@angular/core';
import { TodoItem, TodoService } from '../../services/todo';

@Component({
  selector: 'app-todo-list',
  imports: [CommonModule],
  templateUrl: './todo-list.html',
  styleUrl: './todo-list.css',
})
export class TodoList implements OnInit {
  @Input() todos: TodoItem[] = [];
  @Output() edit = new EventEmitter<TodoItem>();
  @Output() delete = new EventEmitter<number>();
  @Output() complete = new EventEmitter<number>();

  constructor(private todoService: TodoService) {}

  ngOnInit(): void {}

  onEdit(todo: TodoItem): void {
    this.edit.emit(todo);
  }

  onDelete(id: number): void {
    if (confirm('¿Estás seguro de que quieres eliminar esta tarea?')) {
      this.delete.emit(id);
    }
  }

  onComplete(id: number): void {
    this.complete.emit(id);
  }

  escapeHtml(text: string): string {
    const div = document.createElement('div');
    div.textContent = text;
    return div.innerHTML;
  }
}
