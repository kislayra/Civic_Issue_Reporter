package com.civicissue.repository;

import com.civicissue.entity.Role;
import com.civicissue.entity.User;

import org.springframework.data.jpa.repository.JpaRepository;

import java.util.List;
import java.util.Optional;

public interface UserRepository
        extends JpaRepository<User, Long> {

    Optional<User> findByEmail(
            String email
    );



    List<User> findAllByOrderByCivicPointsDesc();



    List<User> findByRoleIn(
            List<Role> roles
    );
}