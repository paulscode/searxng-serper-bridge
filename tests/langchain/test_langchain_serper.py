#!/usr/bin/env python3
"""
LangChain GoogleSerperAPIWrapper Compatibility Test

This script tests whether our SearXNG-Serper bridge works as a drop-in
replacement for the real Serper API when used with LangChain.

Usage:
    # Start the bridge first:
    cd searxng-serper-bridge && npm run dev
    
    # Then run this test:
    python test_langchain_serper.py
"""

import os
import sys
import json
from typing import Any

# Configure to use our bridge instead of real Serper
BRIDGE_URL = os.environ.get("BRIDGE_URL", "http://localhost:3000")
os.environ["SERPER_API_KEY"] = os.environ.get("BRIDGE_API_KEY", "test-api-key")

def test_with_requests():
    """Test the bridge directly with requests to understand the response format"""
    import requests
    
    print("\n" + "="*60)
    print("TEST 1: Direct HTTP Test (understanding response format)")
    print("="*60)
    
    response = requests.post(
        f"{BRIDGE_URL}/search",
        json={"q": "artificial intelligence"},
        headers={"Content-Type": "application/json"}
    )
    
    if response.status_code != 200:
        print(f"❌ FAILED: Got status {response.status_code}")
        print(response.text)
        return False
    
    data = response.json()
    print(f"✅ Status: {response.status_code}")
    print(f"📦 Response keys: {list(data.keys())}")
    
    if "organic" in data:
        print(f"📋 Organic results: {len(data['organic'])}")
        if data['organic']:
            print(f"   First result: {data['organic'][0].get('title', 'No title')[:50]}...")
    
    if "searchParameters" in data:
        print(f"🔍 Search params: {data['searchParameters']}")
    
    if "knowledgeGraph" in data:
        print(f"📚 Knowledge Graph: {data['knowledgeGraph'].get('title', 'Present')}")
    
    return True


def test_google_serper_api_wrapper():
    """Test using LangChain's GoogleSerperAPIWrapper"""
    print("\n" + "="*60)
    print("TEST 2: LangChain GoogleSerperAPIWrapper")
    print("="*60)
    
    try:
        from langchain_community.utilities import GoogleSerperAPIWrapper
    except ImportError:
        print("❌ langchain-community not installed. Run:")
        print("   pip install langchain-community")
        return False
    
    # Create a custom subclass that uses our bridge URL
    class BridgeSerperAPIWrapper(GoogleSerperAPIWrapper):
        """Custom wrapper that points to our bridge instead of Serper"""
        
        def _google_serper_api_results(
            self, search_term: str, search_type: str = "search", **kwargs: Any
        ) -> dict:
            """Override to use our bridge URL"""
            import requests
            
            headers = {
                "X-API-KEY": self.serper_api_key.get_secret_value() if hasattr(self.serper_api_key, 'get_secret_value') else str(self.serper_api_key),
                "Content-Type": "application/json",
            }
            
            params = {
                "q": search_term,
                **{key: value for key, value in kwargs.items() if value is not None},
            }
            
            # Map search_type to our bridge endpoints
            endpoint_map = {
                "search": "/search",
                "news": "/news",
                "images": "/images",
                "places": "/places",
            }
            endpoint = endpoint_map.get(search_type, "/search")
            
            response = requests.post(
                f"{BRIDGE_URL}{endpoint}",
                headers=headers,
                json=params,
            )
            response.raise_for_status()
            return response.json()
    
    # Test the wrapper
    search = BridgeSerperAPIWrapper()
    
    print(f"🔧 Using bridge at: {BRIDGE_URL}")
    print(f"🔑 API Key: {os.environ.get('SERPER_API_KEY', 'not set')[:10]}...")
    
    # Test 1: Basic search using run() method
    print("\n📝 Test 2a: Basic search with run()")
    try:
        result = search.run("What is machine learning?")
        print(f"✅ Got result (length: {len(result)} chars)")
        print(f"   Preview: {result[:200]}...")
    except Exception as e:
        print(f"❌ FAILED: {e}")
        return False
    
    # Test 2: Get full results
    print("\n📝 Test 2b: Full results with results()")
    try:
        results = search.results("Python programming language")
        print(f"✅ Got results object")
        print(f"   Keys: {list(results.keys())}")
        if "organic" in results:
            print(f"   Organic count: {len(results['organic'])}")
    except Exception as e:
        print(f"❌ FAILED: {e}")
        return False
    
    return True


def test_google_serper_run_tool():
    """Test using LangChain's GoogleSerperRun tool"""
    print("\n" + "="*60)
    print("TEST 3: LangChain GoogleSerperRun Tool")
    print("="*60)
    
    try:
        from langchain_community.utilities import GoogleSerperAPIWrapper
        from langchain_community.tools import GoogleSerperRun
    except ImportError:
        print("❌ langchain-community not installed")
        return False
    
    # We need to monkeypatch the wrapper to use our bridge
    import requests
    original_method = GoogleSerperAPIWrapper._google_serper_api_results
    
    def patched_method(self, search_term: str, search_type: str = "search", **kwargs):
        headers = {
            "X-API-KEY": self.serper_api_key.get_secret_value() if hasattr(self.serper_api_key, 'get_secret_value') else str(self.serper_api_key),
            "Content-Type": "application/json",
        }
        params = {"q": search_term, **{k: v for k, v in kwargs.items() if v is not None}}
        endpoint = {"search": "/search", "news": "/news", "images": "/images", "places": "/places"}.get(search_type, "/search")
        
        response = requests.post(f"{BRIDGE_URL}{endpoint}", headers=headers, json=params)
        response.raise_for_status()
        return response.json()
    
    # Apply patch
    GoogleSerperAPIWrapper._google_serper_api_results = patched_method
    
    try:
        wrapper = GoogleSerperAPIWrapper()
        tool = GoogleSerperRun(api_wrapper=wrapper)
        
        print(f"🔧 Tool name: {tool.name}")
        print(f"📝 Tool description: {tool.description[:100]}...")
        
        # Use the tool
        print("\n📝 Test 3a: Using tool.run()")
        result = tool.run("latest news about AI")
        print(f"✅ Got result (length: {len(result)} chars)")
        print(f"   Preview: {result[:200]}...")
        
        return True
    except Exception as e:
        print(f"❌ FAILED: {e}")
        import traceback
        traceback.print_exc()
        return False
    finally:
        # Restore original
        GoogleSerperAPIWrapper._google_serper_api_results = original_method


def test_news_search():
    """Test news search endpoint"""
    print("\n" + "="*60)
    print("TEST 4: News Search")
    print("="*60)
    
    import requests
    
    response = requests.post(
        f"{BRIDGE_URL}/news",
        json={"q": "technology"},
        headers={"Content-Type": "application/json"}
    )
    
    if response.status_code != 200:
        print(f"❌ FAILED: Got status {response.status_code}")
        return False
    
    data = response.json()
    print(f"✅ Status: {response.status_code}")
    print(f"📦 Response keys: {list(data.keys())}")
    
    if "news" in data:
        print(f"📰 News results: {len(data['news'])}")
        if data['news']:
            news_item = data['news'][0]
            print(f"   First: {news_item.get('title', 'No title')[:50]}...")
            print(f"   Source: {news_item.get('source', 'Unknown')}")
    
    return True


def test_images_search():
    """Test images search endpoint"""
    print("\n" + "="*60)
    print("TEST 5: Images Search")
    print("="*60)
    
    import requests
    
    response = requests.post(
        f"{BRIDGE_URL}/images",
        json={"q": "sunset"},
        headers={"Content-Type": "application/json"}
    )
    
    if response.status_code != 200:
        print(f"❌ FAILED: Got status {response.status_code}")
        return False
    
    data = response.json()
    print(f"✅ Status: {response.status_code}")
    print(f"📦 Response keys: {list(data.keys())}")
    
    if "images" in data:
        print(f"🖼️  Image results: {len(data['images'])}")
        if data['images']:
            img = data['images'][0]
            print(f"   First: {img.get('title', 'No title')[:50]}...")
            print(f"   URL: {img.get('imageUrl', 'No URL')[:60]}...")
    
    return True


def main():
    """Run all tests"""
    print("="*60)
    print("SearXNG-Serper Bridge - LangChain Compatibility Tests")
    print("="*60)
    print(f"Bridge URL: {BRIDGE_URL}")
    
    results = []
    
    # Test 1: Direct HTTP
    results.append(("Direct HTTP Test", test_with_requests()))
    
    # Test 2: GoogleSerperAPIWrapper
    results.append(("GoogleSerperAPIWrapper", test_google_serper_api_wrapper()))
    
    # Test 3: GoogleSerperRun Tool
    results.append(("GoogleSerperRun Tool", test_google_serper_run_tool()))
    
    # Test 4: News search
    results.append(("News Search", test_news_search()))
    
    # Test 5: Images search
    results.append(("Images Search", test_images_search()))
    
    # Summary
    print("\n" + "="*60)
    print("TEST SUMMARY")
    print("="*60)
    
    passed = 0
    failed = 0
    for name, result in results:
        status = "✅ PASS" if result else "❌ FAIL"
        print(f"  {status}: {name}")
        if result:
            passed += 1
        else:
            failed += 1
    
    print(f"\nTotal: {passed} passed, {failed} failed")
    
    return failed == 0


if __name__ == "__main__":
    success = main()
    sys.exit(0 if success else 1)
