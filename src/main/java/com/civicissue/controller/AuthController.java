package com.civicissue.controller;

import com.civicissue.dto.LoginRequest;
import com.civicissue.dto.RegisterRequest;
import com.civicissue.entity.User;
import lombok.RequiredArgsConstructor;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.web.bind.annotation.*;
import com.civicissue.repository.UserRepository;

import java.util.HashMap;
import java.util.Map;

@RestController
@RequestMapping("/auth")
@RequiredArgsConstructor
public class AuthController {

    private final UserRepository userRepository;
    private final PasswordEncoder passwordEncoder;

    @PostMapping("/register")
    public String register(@RequestBody RegisterRequest request) {

        User user = new User();

        user.setName(request.getName());
        user.setEmail(request.getEmail());

        user.setPassword(passwordEncoder.encode(request.getPassword()));

        user.setRole(request.getRole());

        userRepository.save(user);

        return "User Registered Successfully";
    }

//    @PostMapping("/login")
//    public String login(@RequestBody LoginRequest request) {
//
//        User user = userRepository.findByEmail(request.getEmail());
//
//        if(user == null) {
//            return "User Not Found";
//        }
//
//        if(passwordEncoder.matches(request.getPassword(), user.getPassword())) {
//            return "Login Successful";
//        }
//
//        return "Invalid Password";
//    }
@PostMapping("/login")
public Map<String, String> login(
        @RequestBody LoginRequest request
) {

    User user =
            userRepository.findByEmail(
                    request.getEmail()
            ).orElse(null);


    Map<String, String> response =
            new HashMap<>();



    if(user == null) {

        response.put(
                "message",
                "User not found"
        );

        return response;
    }



    boolean matches =
            passwordEncoder.matches(
                    request.getPassword(),
                    user.getPassword()
            );



    if(matches) {

        response.put(
                "message",
                "Login Successful"
        );

        response.put(
                "email",
                user.getEmail()
        );

        response.put(
                "role",
                user.getRole().name()
        );

        return response;
    }



    response.put(
            "message",
            "Invalid Password"
    );

    return response;
}
}