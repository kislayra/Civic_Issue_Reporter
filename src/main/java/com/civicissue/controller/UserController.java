package com.civicissue.controller;

import com.civicissue.entity.Role;
import com.civicissue.entity.User;
import com.civicissue.repository.UserRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/users")
@RequiredArgsConstructor
public class UserController {

    private final UserRepository userRepository;



    // Get logged-in user profile

    @GetMapping("/profile/{email}")
    public User getUserProfile(@PathVariable String email) {

        return userRepository
                .findByEmail(email)
                .orElse(null);
    }



    // Leaderboard

    @GetMapping("/leaderboard")
    public List<User> getLeaderboard() {

        return userRepository
                .findAllByOrderByCivicPointsDesc();
    }

    @GetMapping("/admins")
    public List<User> getAllAdmins() {

        return userRepository.findByRoleIn(

                List.of(

                        Role.ROAD_ADMIN,

                        Role.WATER_ADMIN,

                        Role.ELECTRICITY_ADMIN,

                        Role.SANITATION_ADMIN
                )
        );
    }
}