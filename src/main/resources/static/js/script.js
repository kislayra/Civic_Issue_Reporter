async function registerUser() {

    const user = {

        name: document.getElementById("name").value,

        email: document.getElementById("email").value,

        password: document.getElementById("password").value,

        role: document.getElementById("role").value
    };

    const response = await fetch("/auth/register", {

        method: "POST",

        headers: {
            "Content-Type": "application/json"
        },

        body: JSON.stringify(user)
    });

    const result = await response.text();

    alert(result);

    window.location.href = "/login";
}





async function loginUser() {

    const loginData = {

        email: document.getElementById("loginEmail").value,

        password: document.getElementById("loginPassword").value
    };

    const response = await fetch("/auth/login", {

        method: "POST",

        headers: {
            "Content-Type": "application/json"
        },

        body: JSON.stringify(loginData)
    });

    const data = await response.json();



    if(data.message.includes("Successful")) {

        localStorage.setItem(
            "userEmail",
            data.email
        );

        localStorage.setItem(
            "userRole",
            data.role
        );



        if(data.role === "CITIZEN") {

            window.location.href = "/dashboard";
        }
        else if(data.role === "SUPER_ADMIN") {

            window.location.href =
                "/super-admin-dashboard";
        }
        else {

            window.location.href =
                "/admin-dashboard";
        }
    }
    else {

        document.getElementById(
            "loginMessage"
        ).innerText = data.message;
    }
}





function logoutUser() {

    localStorage.clear();

    window.location.href = "/login";
}





async function reportIssue() {

    const imageFile =
        document.getElementById("issueImage").files[0];



    if (!imageFile) {

        alert("Please select an image");

        return;
    }



    const formData = new FormData();



    formData.append(
        "title",
        document.getElementById("issueTitle").value
    );

    formData.append(
        "description",
        document.getElementById("issueDescription").value
    );

    formData.append(
        "category",
        document.getElementById("issueCategory").value
    );

    formData.append(
        "citizenEmail",
        localStorage.getItem("userEmail")
    );

    formData.append(
        "location",
        document.getElementById("locationText").innerText
    );

    formData.append(
        "image",
        imageFile
    );



    const response = await fetch(
        "/issues/report",
        {
            method: "POST",
            body: formData
        }
    );



    const message = await response.text();

    alert(message);



    loadMyIssues();

    loadLeaderboard();
}





async function loadMyIssues() {

    const email = localStorage.getItem("userEmail");

    const response = await fetch("/issues/my/" + email);

    const issues = await response.json();

    let data = "";



    issues.forEach(issue => {

        let statusColor = "gray";

        if(issue.status === "PENDING") {

            statusColor = "red";
        }
        else if(issue.status === "IN_PROGRESS") {

            statusColor = "orange";
        }
        else if(issue.status === "RESOLVED") {

            statusColor = "green";
        }



        data += `

            <div class="report-card">

                <h3>${issue.title}</h3>

                <p>${issue.description}</p>

                <p>
                    <b>Category:</b>
                    ${issue.category}
                </p>

                <p>
                    <b>Status:</b>

                    <span style="
                        color:${statusColor};
                        font-weight:bold;
                    ">
                        ${issue.status}
                    </span>
                </p>

                <p>
                    <b>Location:</b>
                    ${issue.location}
                </p>

                <img
                    src="/uploads/${issue.imageName}"
                    width="250"
                    style="
                        margin-top:10px;
                        border-radius:10px;
                        object-fit:cover;
                    "
                >

            </div>

        `;
    });



    document.getElementById(
        "issueList"
    ).innerHTML = data;
}





function showSection(sectionId) {

    document.getElementById("homeSection")
        .style.display = "none";

    document.getElementById("reportSection")
        .style.display = "none";

    document.getElementById("reportsSection")
        .style.display = "none";

    document.getElementById("leaderboardSection")
        .style.display = "none";



    document.getElementById(sectionId)
        .style.display = "block";
}





async function loadLeaderboard() {

    const response = await fetch(
        "/users/leaderboard"
    );

    const users = await response.json();

    let html = "";



    users.forEach((user, index) => {

        let medal = "🏅";

        if(index === 0) medal = "🥇";
        else if(index === 1) medal = "🥈";
        else if(index === 2) medal = "🥉";



        html += `

            <div class="leaderboard-card">

                ${medal}
                ${user.name}
                -
                ${user.civicPoints} Points

            </div>

        `;
    });



    document.getElementById(
        "leaderboardList"
    ).innerHTML = html;
}





let latitude = "";
let longitude = "";



async function getLocation() {

    if (navigator.geolocation) {

        navigator.geolocation.getCurrentPosition(

            async function(position) {

                latitude = position.coords.latitude;

                longitude = position.coords.longitude;



                const response = await fetch(

                    `https://nominatim.openstreetmap.org/reverse?format=json&lat=${latitude}&lon=${longitude}`

                );



                const data = await response.json();

                const locationName =
                    data.display_name;



                document.getElementById(
                    "locationText"
                ).innerText =

                    "📍 " + locationName;

            },

            function() {

                alert("Unable to fetch location");
            }

        );

    }
    else {

        alert("Geolocation not supported");
    }
}





async function loadDepartmentIssues() {

    const role =
        localStorage.getItem("userRole");



    let category = "";



    if(role === "ROAD_ADMIN") {

        category = "Road";
    }
    else if(role === "WATER_ADMIN") {

        category = "Water";
    }
    else if(role === "ELECTRICITY_ADMIN") {

        category = "Electricity";
    }
    else if(role === "SANITATION_ADMIN") {

        category = "Sanitation";
    }



    const response = await fetch(
        "/issues/department/" + category
    );



    const issues =
        await response.json();



    let data = "";

    let pending = 0;

    let resolved = 0;



    issues.forEach(issue => {

        if(issue.status === "PENDING") {

            pending++;
        }

        if(issue.status === "RESOLVED") {

            resolved++;
        }



        data += `

            <div class="report-card">

                <h3>
                    ${issue.title}
                </h3>

                <p>
                    ${issue.description}
                </p>

                <p>
                    <b>Location:</b>
                    ${issue.location}
                </p>

                <p>
                    <b>Status:</b>
                    ${issue.status}
                </p>



                ${issue.status === "PENDING" ? `

                <button
                    onclick="startProgress(${issue.id})"
                    style="
                        margin-top:10px;
                        background:orange;
                    "
                >
                    Start Work
                </button>

                ` : issue.status === "IN_PROGRESS" ? `

                <button
                    onclick="resolveIssue(${issue.id})"
                    style="
                        margin-top:10px;
                        background:green;
                    "
                >
                    Mark Resolved
                </button>

                ` : `

                <button
                    disabled
                    style="
                        margin-top:10px;
                        background:gray;
                        cursor:not-allowed;
                    "
                >
                    Already Resolved
                </button>

                `}



                <br><br>

                <img
                    src="/uploads/${issue.imageName}"
                    width="250"
                    style="
                        border-radius:10px;
                        object-fit:cover;
                    "
                >

            </div>

        `;
    });



    document.getElementById(
        "adminIssueList"
    ).innerHTML = data;



    document.getElementById(
        "totalReports"
    ).innerText = issues.length;



    document.getElementById(
        "pendingReports"
    ).innerText = pending;



    document.getElementById(
        "resolvedReports"
    ).innerText = resolved;
}





async function startProgress(id) {

    await fetch(

        "/issues/update-status/" +
        id +
        "?status=IN_PROGRESS",

        {
            method: "PUT"
        }
    );



    alert(
        "Issue Marked In Progress"
    );



    loadDepartmentIssues();
}





async function resolveIssue(id) {

    await fetch(

        "/issues/update-status/" +
        id +
        "?status=RESOLVED",

        {
            method: "PUT"
        }
    );



    alert(
        "Issue Resolved Successfully"
    );



    loadDepartmentIssues();
}





async function loadAllComplaints() {

    const response = await fetch(
        "/issues/all"
    );



    const issues =
        await response.json();



    let data = "";



    let pending = 0;

    let resolved = 0;



    issues.forEach(issue => {

        if(issue.status === "PENDING") {

            pending++;
        }

        if(issue.status === "RESOLVED") {

            resolved++;
        }



        data += `

            <div class="report-card">

                <h3>
                    ${issue.title}
                </h3>

                <p>
                    ${issue.description}
                </p>

                <p>
                    <b>Category:</b>
                    ${issue.category}
                </p>

                <p>
                    <b>Status:</b>
                    ${issue.status}
                </p>

                <p>
                    <b>Citizen:</b>
                    ${issue.citizenEmail}
                </p>

                <p>
                    <b>Location:</b>
                    ${issue.location}
                </p>

                <img
                    src="/uploads/${issue.imageName}"
                    width="250"
                    style="
                        margin-top:10px;
                        border-radius:10px;
                        object-fit:cover;
                    "
                >

            </div>

        `;
    });



    document.getElementById(
        "allComplaintsList"
    ).innerHTML = data;



    document.getElementById(
        "totalComplaints"
    ).innerText = issues.length;



    document.getElementById(
        "pendingComplaints"
    ).innerText = pending;



    document.getElementById(
        "resolvedComplaints"
    ).innerText = resolved;
}

async function loadDepartmentSummary(type) {

    const response = await fetch(
        "/issues/all"
    );

    const issues =
        await response.json();



    let road = 0;

    let water = 0;

    let electricity = 0;

    let sanitation = 0;



    issues.forEach(issue => {

        let shouldCount = false;



        if(type === "TOTAL") {

            shouldCount = true;
        }

        else if(
            type === "PENDING" &&
            issue.status === "PENDING"
        ) {

            shouldCount = true;
        }

        else if(
            type === "RESOLVED" &&
            issue.status === "RESOLVED"
        ) {

            shouldCount = true;
        }



        if(shouldCount) {

            if(issue.category === "Road") {

                road++;
            }

            else if(issue.category === "Water") {

                water++;
            }

            else if(issue.category === "Electricity") {

                electricity++;
            }

            else if(issue.category === "Sanitation") {

                sanitation++;
            }
        }
    });



    document.getElementById(
        "departmentSummary"
    ).innerHTML = `

        <div class="card">

            <h2>
                ROAD DEPARTMENT
            </h2>

            <p>
                ${road}
            </p>

        </div>



        <div class="card">

            <h2>
                WATER DEPARTMENT
            </h2>

            <p>
                ${water}
            </p>

        </div>



        <div class="card">

            <h2>
                ELECTRICITY DEPARTMENT
            </h2>

            <p>
                ${electricity}
            </p>

        </div>



        <div class="card">

            <h2>
                SANITATION DEPARTMENT
            </h2>

            <p>
                ${sanitation}
            </p>

        </div>

    `;
}

async function loadDepartmentAdmins() {

    const response = await fetch(
        "/users/admins"
    );

    const admins =
        await response.json();



    let html = "";



    admins.forEach(admin => {

        html += `

            <div class="card">

                <h2>
                    ${admin.role.replace("_", " ")}
                </h2>

                <br>

                <h3>
                    ${admin.name}
                </h3>

                <br>

                <p>
                    ${admin.email}
                </p>

            </div>

        `;
    });



    document.getElementById(
        "departmentAdmins"
    ).innerHTML = html;
}

function showDashboardSection() {

    document.getElementById(
        "dashboardSection"
    ).style.display = "block";



    document.getElementById(
        "adminsSection"
    ).style.display = "none";
}





function showAdminsSection() {

    document.getElementById(
        "dashboardSection"
    ).style.display = "none";



    document.getElementById(
        "adminsSection"
    ).style.display = "block";
}





async function loadDepartmentAdmins() {

    const response =
        await fetch("/users/admins");



    const admins =
        await response.json();



    let html = "";



    admins.forEach(admin => {

        html += `

            <div
                style="
                    background:white;

                    padding:25px;

                    border-radius:15px;

                    margin-bottom:20px;

                    box-shadow:
                        0 2px 10px rgba(0,0,0,0.08);
                "
            >

                <h2
                    style="
                        margin-bottom:20px;
                    "
                >

                    ${admin.role
                        .replace("_ADMIN", "")
                        .replace("_", " ")
                    }

                    DEPARTMENT

                </h2>



                <p
                    style="
                        margin-bottom:10px;

                        font-size:18px;
                    "
                >

                    <strong>
                        Admin-name:
                    </strong>

                    ${admin.name}

                </p>



                <p
                    style="
                        font-size:18px;
                    "
                >

                    <strong>
                        Contact:
                    </strong>

                    ${admin.email}

                </p>

            </div>

        `;
    });



    document.getElementById(
        "departmentAdmins"
    ).innerHTML = html;
}