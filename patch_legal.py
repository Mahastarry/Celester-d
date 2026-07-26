import re

with open('src/components/LegalPages.tsx', 'r') as f:
    code = f.read()

new_sections = """    sections: [
      {
        heading: 'Terms of Service',
        text: 'Welcome to Celesté R&D. By accessing or using our platform, you agree to comply with these terms. You must be of legal age to form a binding contract. You are responsible for safeguarding your account and any activities or actions under your password.'
      },
      {
        heading: 'Privacy Policy',
        text: 'We respect your privacy and are committed to protecting it. We collect data necessary to provide our services, improve user experience, and ensure security. We do not sell your personal data to third parties.'
      },
      {
        heading: 'Refund Policy',
        text: 'All fees are non-refundable except as required by law. Please verify project commitments carefully prior to locking your deposit in escrow.'
      },
      {
        heading: 'Collaboration Policy',
        text: 'Celesté expects all members to uphold strict professional etiquette. Project Owners and Scholars must communicate transparently, honor pre-agreed timelines, and uphold academic integrity.'
      },
      {
        heading: 'Fraud Prevention Policy',
        text: 'We maintain a zero-tolerance policy for fraudulent activities, including identity misrepresentation, spamming, and financial fraud. Suspicious activity may lead to immediate account suspension and forfeiture of funds.'
      },
      {
        heading: 'Payment Disclaimer',
        text: 'Celesté acts solely as an escrow intermediary for research collaborations. We do not guarantee project outcomes, journal publications, or research success.'
      },
      {
        heading: 'Intellectual Property Policy',
        text: 'Unless otherwise negotiated in the project terms, Intellectual Property (IP) generated during a collaboration is jointly owned by the Principal Investigator and contributing Scholars, proportional to their contributions.'
      }
    ]"""

# Replace the existing sections array
code = re.sub(r'sections:\s*\[.*?\]', new_sections, code, flags=re.DOTALL)

with open('src/components/LegalPages.tsx', 'w') as f:
    f.write(code)
print("done")
