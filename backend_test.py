import requests
import sys
import json
import time
from datetime import datetime

class FeatureFuneralAPITester:
    def __init__(self, base_url="https://product-pruning.preview.emergentagent.com"):
        self.base_url = base_url
        self.api_url = f"{base_url}/api"
        self.tests_run = 0
        self.tests_passed = 0
        self.test_feature_id = None
        self.results = []

    def log_result(self, test_name, success, details=""):
        """Log test result"""
        self.tests_run += 1
        if success:
            self.tests_passed += 1
            print(f"✅ {test_name} - PASSED")
        else:
            print(f"❌ {test_name} - FAILED: {details}")
        
        self.results.append({
            "test": test_name,
            "success": success,
            "details": details
        })

    def run_test(self, name, method, endpoint, expected_status, data=None, timeout=30):
        """Run a single API test"""
        url = f"{self.api_url}/{endpoint}"
        headers = {'Content-Type': 'application/json'}

        print(f"\n🔍 Testing {name}...")
        print(f"   URL: {url}")
        
        try:
            if method == 'GET':
                response = requests.get(url, headers=headers, timeout=timeout)
            elif method == 'POST':
                response = requests.post(url, json=data, headers=headers, timeout=timeout)
            elif method == 'PUT':
                response = requests.put(url, json=data, headers=headers, timeout=timeout)
            elif method == 'DELETE':
                response = requests.delete(url, headers=headers, timeout=timeout)

            success = response.status_code == expected_status
            
            if success:
                self.log_result(name, True)
                try:
                    return True, response.json() if response.content else {}
                except:
                    return True, {}
            else:
                error_msg = f"Expected {expected_status}, got {response.status_code}"
                if response.content:
                    try:
                        error_detail = response.json()
                        error_msg += f" - {error_detail}"
                    except:
                        error_msg += f" - {response.text[:200]}"
                self.log_result(name, False, error_msg)
                return False, {}

        except Exception as e:
            self.log_result(name, False, f"Exception: {str(e)}")
            return False, {}

    def test_api_root(self):
        """Test API root endpoint"""
        return self.run_test("API Root", "GET", "", 200)

    def test_dashboard_overview(self):
        """Test dashboard overview endpoint"""
        return self.run_test("Dashboard Overview", "GET", "dashboard/overview", 200)

    def test_analytics_summary(self):
        """Test analytics summary endpoint"""
        return self.run_test("Analytics Summary", "GET", "analytics/summary", 200)

    def test_get_features_empty(self):
        """Test getting features (initially empty)"""
        return self.run_test("Get Features (Empty)", "GET", "features", 200)

    def test_create_feature(self):
        """Test creating a new feature"""
        feature_data = {
            "name": "Test Analytics Dashboard",
            "description": "A comprehensive analytics dashboard for testing feature analysis capabilities",
            "category": "Core",
            "release_date": "2024-01-15",
            "owner": "Product Team",
            "dependencies": ["User Authentication", "Data Pipeline"],
            "visibility_level": "Primary UI"
        }
        
        success, response = self.run_test("Create Feature", "POST", "features", 200, feature_data)
        if success and 'id' in response:
            self.test_feature_id = response['id']
            print(f"   Created feature with ID: {self.test_feature_id}")
        return success, response

    def test_get_feature_by_id(self):
        """Test getting a specific feature by ID"""
        if not self.test_feature_id:
            self.log_result("Get Feature by ID", False, "No feature ID available")
            return False, {}
        
        return self.run_test("Get Feature by ID", "GET", f"features/{self.test_feature_id}", 200)

    def test_get_all_features(self):
        """Test getting all features after creation"""
        return self.run_test("Get All Features", "GET", "features", 200)

    def test_create_analytics_events(self):
        """Test creating analytics events for the feature"""
        if not self.test_feature_id:
            self.log_result("Create Analytics Events", False, "No feature ID available")
            return False, {}

        events = [
            {
                "feature_id": self.test_feature_id,
                "event_type": "view",
                "user_segment": "power_users",
                "depth": 3
            },
            {
                "feature_id": self.test_feature_id,
                "event_type": "interaction",
                "user_segment": "casual_users",
                "depth": 1
            },
            {
                "feature_id": self.test_feature_id,
                "event_type": "view",
                "user_segment": "enterprise_users",
                "depth": 5
            }
        ]

        all_success = True
        for i, event in enumerate(events):
            success, _ = self.run_test(f"Create Analytics Event {i+1}", "POST", "analytics/events", 200, event)
            if not success:
                all_success = False

        return all_success, {}

    def test_create_support_tickets(self):
        """Test creating support tickets for the feature"""
        if not self.test_feature_id:
            self.log_result("Create Support Tickets", False, "No feature ID available")
            return False, {}

        tickets = [
            {
                "feature_id": self.test_feature_id,
                "severity": "medium",
                "description": "Users report slow loading times on the analytics dashboard"
            },
            {
                "feature_id": self.test_feature_id,
                "severity": "low",
                "description": "Minor UI alignment issue in the chart legends"
            }
        ]

        all_success = True
        for i, ticket in enumerate(tickets):
            success, _ = self.run_test(f"Create Support Ticket {i+1}", "POST", "support/tickets", 200, ticket)
            if not success:
                all_success = False

        return all_success, {}

    def test_feature_health(self):
        """Test getting feature health metrics"""
        if not self.test_feature_id:
            self.log_result("Get Feature Health", False, "No feature ID available")
            return False, {}
        
        return self.run_test("Get Feature Health", "GET", f"features/{self.test_feature_id}/health", 200)

    def test_ai_analysis(self):
        """Test AI-powered feature analysis"""
        if not self.test_feature_id:
            self.log_result("AI Feature Analysis", False, "No feature ID available")
            return False, {}
        
        print("   Note: AI analysis may take 10-30 seconds...")
        return self.run_test("AI Feature Analysis", "POST", f"features/{self.test_feature_id}/analyze", 200, timeout=60)

    def test_get_feature_insights(self):
        """Test getting feature insights after analysis"""
        if not self.test_feature_id:
            self.log_result("Get Feature Insights", False, "No feature ID available")
            return False, {}
        
        return self.run_test("Get Feature Insights", "GET", f"features/{self.test_feature_id}/insights", 200)

    def test_create_sunset_plan(self):
        """Test creating a sunset plan"""
        if not self.test_feature_id:
            self.log_result("Create Sunset Plan", False, "No feature ID available")
            return False, {}
        
        print("   Note: Sunset plan generation may take 10-30 seconds...")
        return self.run_test("Create Sunset Plan", "POST", f"features/{self.test_feature_id}/sunset-plan", 200, timeout=60)

    def test_get_sunset_plan(self):
        """Test getting the sunset plan"""
        if not self.test_feature_id:
            self.log_result("Get Sunset Plan", False, "No feature ID available")
            return False, {}
        
        return self.run_test("Get Sunset Plan", "GET", f"features/{self.test_feature_id}/sunset-plan", 200)

    def test_update_feature(self):
        """Test updating a feature"""
        if not self.test_feature_id:
            self.log_result("Update Feature", False, "No feature ID available")
            return False, {}

        update_data = {
            "name": "Updated Analytics Dashboard",
            "description": "An updated comprehensive analytics dashboard with enhanced features",
            "category": "Core",
            "release_date": "2024-01-15",
            "owner": "Product Team",
            "dependencies": ["User Authentication", "Data Pipeline", "Notification Service"],
            "visibility_level": "Primary UI"
        }
        
        return self.run_test("Update Feature", "PUT", f"features/{self.test_feature_id}", 200, update_data)

    def test_delete_feature(self):
        """Test deleting a feature"""
        if not self.test_feature_id:
            self.log_result("Delete Feature", False, "No feature ID available")
            return False, {}
        
        return self.run_test("Delete Feature", "DELETE", f"features/{self.test_feature_id}", 200)

    def run_comprehensive_test(self):
        """Run all tests in sequence"""
        print("🚀 Starting Feature Funeral API Comprehensive Test")
        print(f"   Base URL: {self.base_url}")
        print(f"   API URL: {self.api_url}")
        print("=" * 60)

        # Basic API tests
        self.test_api_root()
        self.test_dashboard_overview()
        self.test_analytics_summary()
        self.test_get_features_empty()

        # Feature lifecycle tests
        self.test_create_feature()
        self.test_get_feature_by_id()
        self.test_get_all_features()

        # Analytics and support data
        self.test_create_analytics_events()
        self.test_create_support_tickets()

        # Health and AI analysis
        self.test_feature_health()
        self.test_ai_analysis()
        self.test_get_feature_insights()

        # Sunset planning
        self.test_create_sunset_plan()
        self.test_get_sunset_plan()

        # Update and cleanup
        self.test_update_feature()
        # Note: Skipping delete to keep test data for frontend testing
        # self.test_delete_feature()

        # Final summary
        print("\n" + "=" * 60)
        print(f"📊 Test Results: {self.tests_passed}/{self.tests_run} tests passed")
        
        if self.tests_passed == self.tests_run:
            print("🎉 All tests passed! API is working correctly.")
            return 0
        else:
            print("⚠️  Some tests failed. Check the details above.")
            failed_tests = [r for r in self.results if not r['success']]
            print("\nFailed tests:")
            for test in failed_tests:
                print(f"   - {test['test']}: {test['details']}")
            return 1

def main():
    tester = FeatureFuneralAPITester()
    return tester.run_comprehensive_test()

if __name__ == "__main__":
    sys.exit(main())