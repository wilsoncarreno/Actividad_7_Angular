import { CommonModule } from '@angular/common';
import { Component, EventEmitter, Input, OnInit, Output } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { TodoItem } from '../../services/todo';

@Component({
  selector: 'app-todo-form',
  imports: [CommonModule, FormsModule],
  templateUrl: './todo-form.html',
  styleUrl: './todo-form.css',
})
export class TodoForm implements OnInit {
  @Input() isVisible = false;
  @Input() editingTodo: TodoItem | null = null;
  @Output() save = new EventEmitter<Partial<TodoItem>>();
  @Output() cancel = new EventEmitter<void>();

  todo: Partial<TodoItem> = {
    title: '',
    description: '',
    priority: 3,
    dueAt: '',
    isCompleted: false
  };

  ngOnInit(): void {}

  ngOnChanges(): void {
    if (this.editingTodo) {
      this.todo = { ...this.editingTodo };
      this.todo.dueAt = this.editingTodo.dueAt ? new Date(this.editingTodo.dueAt).toISOString().slice(0, 16) : '';
    } else {
      this.resetForm();
    }
  }

  onSubmit(): void {
    if (!this.todo.title?.trim()) return;

    const todoData = { ...this.todo };
    if (todoData.dueAt) {
      todoData.dueAt = new Date(todoData.dueAt).toISOString();
    } else {
      delete todoData.dueAt;
    }

    this.save.emit(todoData);
  }

  onCancel(): void {
    this.cancel.emit();
  }

  private resetForm(): void {
    this.todo = {
      title: '',
      description: '',
      priority: 3,
      dueAt: '',
      isCompleted: false
    };
  }
}
