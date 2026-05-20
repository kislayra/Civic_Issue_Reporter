package com.civicissue.repository;

import com.civicissue.entity.Issue;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.List;

public interface IssueRepository extends JpaRepository<Issue, Long>
{

    List<Issue> findByCitizenEmail(
            String citizenEmail
    );

    List<Issue> findByCategory(
            String category
    );
}