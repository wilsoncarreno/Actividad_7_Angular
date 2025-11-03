import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable, map } from 'rxjs';

export interface TodoItem {
  id: number;
  title: string;
  description?: string;
  priority: number;
  dueAt?: string;
  isCompleted: boolean;
}

@Injectable({
  providedIn: 'root',
})
export class TodoService {
  private apiUrl = 'https://todoapitest.juansegaliz.com/Todos';

  constructor(private http: HttpClient) {}

  getTodos(): Observable<TodoItem[]> {
    return this.http.get<{ code: number; data: TodoItem[] }>(this.apiUrl).pipe(
      map(response => response.data || [])
    );
  }

  createTodo(todo: Omit<TodoItem, 'id'>): Observable<any> {
    return this.http.post(this.apiUrl, todo);
  }

  updateTodo(id: number, todo: Partial<TodoItem>): Observable<any> {
    return this.http.put(`${this.apiUrl}/${id}`, todo);
  }

  deleteTodo(id: number): Observable<any> {
    return this.http.delete(`${this.apiUrl}/${id}`);
  }
}
