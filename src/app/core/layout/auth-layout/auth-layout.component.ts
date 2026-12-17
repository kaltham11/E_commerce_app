import { Component } from '@angular/core';
import { RouterOutlet } from '@angular/router';

/** Login / register / forgot password: picture on one side, the form on the other (like the demo). */
@Component({
  selector: 'app-auth-layout',
  imports: [RouterOutlet],
  templateUrl: './auth-layout.component.html',
  styleUrl: './auth-layout.component.scss',
})
export class AuthLayoutComponent {}
