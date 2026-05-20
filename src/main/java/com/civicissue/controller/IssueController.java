package com.civicissue.controller;
import org.springframework.web.bind.annotation.PutMapping;
import com.civicissue.entity.Issue;
import com.civicissue.entity.User;
import com.civicissue.repository.IssueRepository;
import com.civicissue.repository.UserRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.web.bind.annotation.*;
import org.springframework.web.multipart.MultipartFile;

import java.io.File;
import java.io.IOException;
import java.util.List;
import java.util.UUID;

@RestController
@RequestMapping("/issues")
@RequiredArgsConstructor
public class IssueController {

    private final IssueRepository issueRepository;

    private final UserRepository userRepository;



    @PostMapping("/report")
    public String reportIssue(

            @RequestParam("title") String title,
            @RequestParam("description") String description,
            @RequestParam("category") String category,
            @RequestParam("citizenEmail") String citizenEmail,
            @RequestParam("location") String location,
            @RequestParam("image") MultipartFile image

    ) throws IOException {

        // Generate unique image name

        String imageName =
                UUID.randomUUID() + "_" + image.getOriginalFilename();



        // Save image in uploads folder

        String uploadDir =
                System.getProperty("user.dir")
                        + "/uploads/";

        File uploadPath = new File(uploadDir);

        if (!uploadPath.exists()) {
            uploadPath.mkdirs();
        }

        image.transferTo(
                new File(uploadDir + imageName)
        );



        // Save issue

        Issue issue = new Issue();

        issue.setTitle(title);
        issue.setDescription(description);
        issue.setCategory(category);
        issue.setCitizenEmail(citizenEmail);
        issue.setLocation(location);

        issue.setImageName(imageName);

        issue.setStatus("PENDING");

        issueRepository.save(issue);



        // Add civic points

        User user =
                userRepository
                        .findByEmail(citizenEmail)
                        .orElse(null);

        user.setCivicPoints(
                user.getCivicPoints() + 5
        );

        userRepository.save(user);

        return "Issue Reported Successfully";
    }



    @GetMapping("/my/{email}")
    public List<Issue> getMyIssues(
            @PathVariable String email
    ) {

        return issueRepository
                .findByCitizenEmail(email);
    }
    @GetMapping("/department/{category}")
    public List<Issue> getDepartmentIssues(
            @PathVariable String category
    ) {

        return issueRepository
                .findByCategory(category);
    }

    @PutMapping("/update-status/{id}")
    public String updateStatus(

            @PathVariable Long id,

            @RequestParam String status
    ) {

        Issue issue =
                issueRepository.findById(id)
                        .orElse(null);



        if(issue == null) {

            return "Issue Not Found";
        }



        issue.setStatus(status);



        issueRepository.save(issue);



        return "Status Updated";
    }
    @GetMapping("/all")
    public List<Issue> getAllIssues() {

        return issueRepository.findAll();
    }
}