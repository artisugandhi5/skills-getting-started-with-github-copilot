document.addEventListener("DOMContentLoaded", () => {
  const activitiesList = document.getElementById("activities-list");
  const activitySelect = document.getElementById("activity");
  const signupForm = document.getElementById("signup-form");
  const messageDiv = document.getElementById("message");

  // Function to fetch activities from API
  async function fetchActivities() {
    try {
      const response = await fetch("/activities");
      const activities = await response.json();

      // Clear loading message
      activitiesList.innerHTML = "";

      // Populate activities list
      Object.entries(activities).forEach(([name, details]) => {
        const activityCard = document.createElement("div");
        activityCard.className = "activity-card";

        const spotsLeft = details.max_participants - details.participants.length;


        // Create participants list HTML (no bullets, with delete icon)
        let participantsHTML = "<div class='participants-list'>";
        if (Array.isArray(details.participants) && details.participants.length > 0) {
          details.participants.forEach(email => {
            participantsHTML += `
              <div class='participant-item'>
                <span class='participant-email'>${email}</span>
                <span class='delete-participant' title='Remove participant' data-activity='${encodeURIComponent(name)}' data-email='${encodeURIComponent(email)}'>&#128465;</span>
              </div>
            `;
          });
        } else {
          participantsHTML += "<div class='no-participants'>No participants yet</div>";
        }
        participantsHTML += "</div>";

        activityCard.innerHTML = `
          <h4>${name}</h4>
          <p>${details.description}</p>
          <p><strong>Schedule:</strong> ${details.schedule}</p>
          <p><strong>Availability:</strong> ${spotsLeft} spots left</p>
          <div class="participants-section">
            <strong>Participants:</strong>
            ${participantsHTML}
          </div>
        `;

        activitiesList.appendChild(activityCard);

        // Add delete event listeners for participants
        activityCard.querySelectorAll('.delete-participant').forEach(icon => {
          icon.addEventListener('click', async (e) => {
            const activityName = decodeURIComponent(icon.getAttribute('data-activity'));
            const email = decodeURIComponent(icon.getAttribute('data-email'));
            // Call backend to remove participant
            try {
              const response = await fetch(`/activities/${encodeURIComponent(activityName)}/unregister?email=${encodeURIComponent(email)}`, {
                method: 'POST',
              });
              if (response.ok) {
                // Refresh activities list
                fetchActivities();
                messageDiv.textContent = `Removed ${email} from ${activityName}`;
                messageDiv.className = "success";
              } else {
                const result = await response.json();
                messageDiv.textContent = result.detail || "Failed to remove participant.";
                messageDiv.className = "error";
              }
              messageDiv.classList.remove("hidden");
              setTimeout(() => {
                messageDiv.classList.add("hidden");
              }, 5000);
            } catch (error) {
              messageDiv.textContent = "Error removing participant.";
              messageDiv.className = "error";
              messageDiv.classList.remove("hidden");
            }
          });
        });

        // Add option to select dropdown
        const option = document.createElement("option");
        option.value = name;
        option.textContent = name;
        activitySelect.appendChild(option);
      });
    } catch (error) {
      activitiesList.innerHTML = "<p>Failed to load activities. Please try again later.</p>";
      console.error("Error fetching activities:", error);
    }
  }

  // Handle form submission
  signupForm.addEventListener("submit", async (event) => {
    event.preventDefault();

    const email = document.getElementById("email").value;
    const activity = document.getElementById("activity").value;

    try {
      const response = await fetch(
        `/activities/${encodeURIComponent(activity)}/signup?email=${encodeURIComponent(email)}`,
        {
          method: "POST",
        }
      );

      const result = await response.json();

      if (response.ok) {
        messageDiv.textContent = result.message;
        messageDiv.className = "success";
        signupForm.reset();
        fetchActivities(); // Refresh activities list after successful signup
      } else {
        messageDiv.textContent = result.detail || "An error occurred";
        messageDiv.className = "error";
      }

      messageDiv.classList.remove("hidden");

      // Hide message after 5 seconds
      setTimeout(() => {
        messageDiv.classList.add("hidden");
      }, 5000);
    } catch (error) {
      messageDiv.textContent = "Failed to sign up. Please try again.";
      messageDiv.className = "error";
      messageDiv.classList.remove("hidden");
      console.error("Error signing up:", error);
    }
  });

  // Initialize app
  fetchActivities();
});

// Add pretty styles for participants list (no bullets, delete icon)
const style = document.createElement('style');
style.textContent = `
  .participants-section {
    margin-top: 10px;
    background: #f1f8e9;
    border-radius: 4px;
    padding: 10px 12px 8px 12px;
    box-shadow: 0 1px 2px rgba(60, 80, 60, 0.04);
  }
  .participants-section strong {
    color: #388e3c;
    font-size: 15px;
    display: block;
    margin-bottom: 6px;
  }
  .participants-list {
    margin-left: 0;
    margin-bottom: 0;
    color: #2e7d32;
    font-size: 15px;
    padding-left: 0;
  }
  .participant-item {
    display: flex;
    align-items: center;
    margin-bottom: 4px;
    padding: 4px 0 4px 0;
    border-bottom: 1px solid #e0e0e0;
    word-break: break-all;
  }
  .participant-email {
    flex: 1;
    padding-right: 8px;
  }
  .delete-participant {
    color: #c62828;
    cursor: pointer;
    font-size: 18px;
    margin-left: 6px;
    transition: color 0.2s;
    user-select: none;
  }
  .delete-participant:hover {
    color: #ff1744;
  }
  .no-participants {
    color: #888;
    font-style: italic;
    padding: 2px 0;
  }
`;
document.head.appendChild(style);
