package com.civicissue.controller;

import org.springframework.stereotype.Controller;

import org.springframework.web.bind.annotation.GetMapping;

@Controller
public class PageController {

    @GetMapping("/")
    public String home() {

        return "login";
    }



    @GetMapping("/login")
    public String login() {

        return "login";
    }



    @GetMapping("/register")
    public String register() {

        return "register";
    }



    @GetMapping("/dashboard")
    public String dashboard() {

        return "dashboard";
    }



    @GetMapping("/admin-dashboard")
    public String adminDashboard() {

        return "admin-dashboard";
    }
    @GetMapping("/super-admin-dashboard")
    public String superAdminDashboard() {

        return "super-admin-dashboard";
    }
}