import re

with open('src/components/LegalPages.tsx', 'r') as f:
    code = f.read()

# We want to replace the `getPageContent` function
# Let's find where it starts and ends
start_idx = code.find('const getPageContent = () => {')
end_idx = code.find('if (isAboutUs) {')

if start_idx != -1 and end_idx != -1:
    policies = """
  const content = {
    title: 'Terms, Governance & Policies',
    icon: ShieldCheck,
    accent: 'text-purple-600 bg-purple-50 border-purple-100',
    subtitle: 'Celesté is committed to fostering a safe, transparent, and collaborative ecosystem for researchers, founders, and innovators worldwide. By using the platform, users agree to uphold the principles of integrity, professionalism, and responsible collaboration.',
    sections: [
      {
        heading: 'Terms of Service',
        text: 'Welcome to Celesté R&D. By accessing or using our platform, you agree to comply with these terms. You must be of legal age to form a binding contract. You are responsible for safeguarding your account and any activities or actions under your password.'
      },
      {
        heading: 'Privacy Policy',
        text: 'We respect your privacy and are committed to protecting it. We collect data necessary to provide our services, improve user experience, and ensure security. We do not sell your personal data to third parties.'
      },
      {
        heading: 'Subscription & Billing Policy',
        text: 'Collaboration limits are enforced according to subscription tiers. Payments for subscriptions are billed in advance on a recurring basis. All fees are non-refundable except as required by law or specified in our Refund Policy.'
      },
      {
        heading: 'Collaboration Policy',
        text: 'Users are expected to engage respectfully. Users are responsible for conducting their own due diligence before collaborating. Approved candidates must complete payment within the allotted time or risk losing their position. Project Owners are responsible for confirming private payments.'
      },
      {
        heading: 'Payment & Transaction Disclaimer',
        text: 'Celesté is not responsible for disputes arising from private payments or transactions between users. We facilitate connections, but users are fully responsible for conducting their own due diligence before initiating payments or collaborating.'
      },
      {
        heading: 'Fraud Prevention Policy',
        text: 'We maintain a zero tolerance policy for fraud, impersonation, harassment, and malicious activity. We employ automated and manual monitoring to detect anomalies and fraudulent behavior.'
      },
      {
        heading: 'Community Guidelines',
        text: 'Our community thrives on mutual respect and academic integrity. Users must not engage in harassment, hate speech, or disruptive behavior. We expect all interactions to be professional, constructive, and relevant to research.'
      },
      {
        heading: 'Content Moderation Policy',
        text: 'Celesté reserves the right to moderate, edit, or remove content that violates platform policies, including plagiarized research, offensive material, or spam. We may take these actions at our sole discretion.'
      },
      {
        heading: 'Account Suspension & Termination Policy',
        text: 'Accounts involved in suspicious activity, fraud, or violations of these policies may be suspended or permanently terminated without notice. Terminated users forfeit access to their data and active collaborations.'
      },
      {
        heading: 'Intellectual Property Policy',
        text: 'Users retain full ownership of their intellectual property. By posting content, you grant Celesté a non-exclusive license to host and display the content as necessary to operate the platform.'
      },
      {
        heading: 'Data Retention Policy',
        text: 'All projects, applications, messages, comments, and collaboration history are permanently stored on our infrastructure unless explicitly deleted by an authorized user or removed due to a policy violation.'
      },
      {
        heading: 'Notification Policy',
        text: 'By using the platform, you consent to receive electronic notifications regarding your account, collaborations, and platform updates. You may opt out of non-essential communications through your account settings.'
      },
      {
        heading: 'Refund Policy',
        text: 'Platform subscription fees are generally non-refundable. For private transactions between users, any refund negotiations must be handled directly between the parties involved; Celesté will not intervene.'
      },
      {
        heading: 'Limitation of Liability',
        text: 'To the maximum extent permitted by law, Celesté shall not be liable for any indirect, incidental, special, consequential, or punitive damages resulting from your use of or inability to use the platform.'
      },
      {
        heading: 'Contact & Support',
        text: 'For questions, disputes, or support inquiries, please contact our administrative team via the platform\\'s support portal or the designated legal contact email.'
      },
      {
        heading: 'Platform Governance Charter',
        text: 'This charter serves as our constitution. Celesté is committed to fostering a safe, transparent, and collaborative ecosystem for researchers, founders, and innovators worldwide. By using the platform, users agree to uphold the principles of integrity, professionalism, and responsible collaboration.'
      }
    ]
  };
  
  """
    new_code = code[:start_idx] + policies + code[end_idx:]
    
    # We also need to remove `const content = getPageContent();`
    new_code = new_code.replace("const content = getPageContent();", "")
    
    with open('src/components/LegalPages.tsx', 'w') as f:
        f.write(new_code)
    print("Done")
else:
    print("Failed to find boundaries")
