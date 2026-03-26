export const metadata = {
  title: 'Terms of Service - API Tool',
  description: 'Terms of service for our API development tool'
};

export default function Terms() {
  const currentDate = new Date().toLocaleDateString('en-US', {
    year: 'numeric',
    month: 'long',
    day: 'numeric'
  });

  return (
    <div className="min-h-screen bg-gray-50 py-12">
      <div className="max-w-4xl mx-auto px-6">
        <div className="bg-white rounded-lg shadow-sm p-8">
          <h1 className="text-3xl font-bold text-gray-900 mb-8">Terms of Service</h1>
          
          <p className="text-sm text-gray-600 mb-8">Last updated: {currentDate}</p>

          <div className="prose prose-gray max-w-none">
            <h2 className="text-xl font-semibold text-gray-900 mt-8 mb-4">1. Acceptance of Terms</h2>
            <p className="text-gray-700 mb-4">
              By accessing and using API Tool (&quot;Service&quot;), you accept and agree to be bound by the terms and provision of this agreement.
            </p>

            <h2 className="text-xl font-semibold text-gray-900 mt-8 mb-4">2. Description of Service</h2>
            <p className="text-gray-700 mb-4">
              API Tool is a web-based platform that provides developers with tools for API testing, documentation, and project management. The Service is provided on a subscription basis for $9 per month.
            </p>

            <h2 className="text-xl font-semibold text-gray-900 mt-8 mb-4">3. User Accounts</h2>
            <p className="text-gray-700 mb-4">
              You must create an account to access certain features of the Service. You are responsible for maintaining the confidentiality of your account credentials and for all activities that occur under your account.
            </p>

            <h2 className="text-xl font-semibold text-gray-900 mt-8 mb-4">4. Payment Terms</h2>
            <div className="text-gray-700 mb-4">
              <p className="mb-2">• Subscription fee: $9 per month, billed monthly</p>
              <p className="mb-2">• Payments are processed through Stripe</p>
              <p className="mb-2">• Subscriptions automatically renew unless cancelled</p>
              <p className="mb-2">• No refunds for partial months of service</p>
              <p className="mb-2">• You may cancel your subscription at any time</p>
            </div>

            <h2 className="text-xl font-semibold text-gray-900 mt-8 mb-4">5. Acceptable Use</h2>
            <div className="text-gray-700 mb-4">
              <p className="mb-2">You agree not to:</p>
              <ul className="list-disc list-inside ml-4">
                <li>Use the Service for any illegal purposes</li>
                <li>Attempt to gain unauthorized access to other users&apos; data</li>
                <li>Transmit viruses, malware, or other harmful code</li>
                <li>Reverse engineer or attempt to extract source code</li>
                <li>Use the Service to spam or send unsolicited communications</li>
                <li>Violate any applicable laws or regulations</li>
              </ul>
            </div>

            <h2 className="text-xl font-semibold text-gray-900 mt-8 mb-4">6. Data and Privacy</h2>
            <p className="text-gray-700 mb-4">
              Your use of the Service is also governed by our Privacy Policy. We collect and use your data as described in our Privacy Policy, which is incorporated into these Terms by reference.
            </p>

            <h2 className="text-xl font-semibold text-gray-900 mt-8 mb-4">7. Intellectual Property</h2>
            <p className="text-gray-700 mb-4">
              The Service and its original content, features, and functionality are owned by API Tool and are protected by international copyright, trademark, patent, trade secret, and other intellectual property laws.
            </p>

            <h2 className="text-xl font-semibold text-gray-900 mt-8 mb-4">8. Service Availability</h2>
            <p className="text-gray-700 mb-4">
              We strive to maintain high availability but do not guarantee uninterrupted access to the Service. We may suspend or terminate the Service for maintenance, security, or other operational reasons.
            </p>

            <h2 className="text-xl font-semibold text-gray-900 mt-8 mb-4">9. Limitation of Liability</h2>
            <p className="text-gray-700 mb-4">
              TO THE MAXIMUM EXTENT PERMITTED BY LAW, API TOOL SHALL NOT BE LIABLE FOR ANY INDIRECT, INCIDENTAL, SPECIAL, CONSEQUENTIAL, OR PUNITIVE DAMAGES, OR ANY LOSS OF PROFITS OR REVENUES.
            </p>

            <h2 className="text-xl font-semibold text-gray-900 mt-8 mb-4">10. Termination</h2>
            <p className="text-gray-700 mb-4">
              We may terminate or suspend your account and access to the Service immediately, without prior notice, for conduct that we believe violates these Terms or is harmful to other users, us, or third parties.
            </p>

            <h2 className="text-xl font-semibold text-gray-900 mt-8 mb-4">11. Changes to Terms</h2>
            <p className="text-gray-700 mb-4">
              We reserve the right to modify these Terms at any time. We will provide notice of material changes via email or through the Service. Your continued use of the Service after such modifications constitutes acceptance of the updated Terms.
            </p>

            <h2 className="text-xl font-semibold text-gray-900 mt-8 mb-4">12. Governing Law</h2>
            <p className="text-gray-700 mb-4">
              These Terms shall be governed by and construed in accordance with the laws of the jurisdiction where API Tool operates, without regard to conflict of law provisions.
            </p>

            <h2 className="text-xl font-semibold text-gray-900 mt-8 mb-4">13. Contact Information</h2>
            <p className="text-gray-700 mb-8">
              If you have any questions about these Terms, please contact us through the contact information provided on our website.
            </p>
          </div>

          <div className="border-t pt-6 mt-8">
            <p className="text-sm text-gray-500">
              By using API Tool, you acknowledge that you have read, understood, and agree to be bound by these Terms of Service.
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}