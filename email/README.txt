CUSTOMER CONFIRMATION EMAIL (free, works on a static site)

1. Create a free account at https://www.emailjs.com
2. Email Services > Add New Service > connect the Gmail you want emails to come from.
3. Email Templates > Create New Template:
   - Subject:  Your booking at Lola Beauty Salon, {{to_name}}
   - To Email: {{to_email}}
   - Content:  switch to the code/HTML editor and paste all of booking-confirmation.html
4. Account > General: copy your Public Key.
5. Open script.js and fill in EMAILJS_PUBLIC_KEY, EMAILJS_SERVICE_ID, EMAILJS_TEMPLATE_ID.
6. Commit and push. Render redeploys automatically.

Notes:
- The email only goes out when the customer types an email address (the field is optional).
- The logo loads from your live site: images/lola-240.png must stay deployed.
- Your Web3Forms booking alert to the salon owner keeps working as before.
- When the owner confirms the real address, search the project for fssaazi46@gmail.com
  and replace it (index.html and booking-confirmation.html).
