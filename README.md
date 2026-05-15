# AI Task Manager Demonstration

Here is a recorded demonstration of your **AI Task Manager** application in action. The video highlights the core workflow, from user sign-up to leveraging the AI task generation feature.



## What this Demo Covers

1. **User Authentication**: 
   - Starting from the login screen, we switch to **Sign Up** mode.
   - We create a brand new account (`demo100@example.com`).
   - The app securely signs the user in and redirects them to their personalized Dashboard.

2. **Project Management**:
   - Navigation to the **Tasks** section.
   - Creating a new project named **Demo Project** to organize the incoming work.

3. **AI Task Generation**:
   - Creating a new task with a raw, unstructured description (`"fix the bug in login asap and make sure it is secure"`).
   - Clicking the **Enhance with AI** button triggers your FastAPI backend endpoint.
   - The AI automatically processes the input, transforming it into a structured, professional task with an appropriate title, adjusted priority (`High`), and enhanced instructions.

4. **Tracking Progress**:
   - The newly generated task is saved and bound to the "Demo Project".
   - We demonstrate interacting with the UI by changing the task status from `Pending` to `Completed`.
   - Returning to the Dashboard, the statistics instantly update to reflect `1 Total Task` and `1 Completed Task`.

Your full-stack application (React frontend + FastAPI backend) is performing perfectly!
