
package com.civicissue.dto;

import lombok.Data;

@Data
public class IssueRequest {

    private String title;

    private String description;

    private String category;

    private String citizenEmail;
}