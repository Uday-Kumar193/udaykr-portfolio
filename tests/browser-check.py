"""Actual Chromium UI acceptance: authenticated editor + mocked Supabase. No real credentials.
Run: pip install playwright; playwright install chromium; python tests/browser-check.py
Optional: BROWSER_EXECUTABLE=/path/to/chromium QA_SCREENSHOTS=/tmp/portfolio-qa python tests/browser-check.py
"""
import json, os, threading, base64, tempfile
from pathlib import Path
from functools import partial
from http.server import ThreadingHTTPServer, SimpleHTTPRequestHandler
from playwright.sync_api import sync_playwright, expect

ROOT=Path(__file__).resolve().parents[1]
# Simulate a GitHub Pages project deployed below a repository path.
PREFIX=os.environ.get("QA_PREFIX","/portfolio-v3")
class Quiet(SimpleHTTPRequestHandler):
 def log_message(self,*args): pass
 def translate_path(self,path):
  if PREFIX and (path==PREFIX or path.startswith(PREFIX+"/")):
   path=path[len(PREFIX):] or "/"
  return super().translate_path(path)
server=ThreadingHTTPServer(("127.0.0.1",0),partial(Quiet,directory=str(ROOT)))
threading.Thread(target=server.serve_forever,daemon=True).start()
BASE=f"http://127.0.0.1:{server.server_address[1]}"+PREFIX
QA=Path(os.environ.get("QA_SCREENSHOTS","/tmp/portfolio-v3-qa")); QA.mkdir(parents=True,exist_ok=True)
errors=[]
def tab(page,name):
 page.locator("#admin-tabs").get_by_role("button",name=name,exact=True).click()
def edit_record(page,index=0):
 record=page.locator(".edit-record").nth(index)
 if not record.locator("summary").evaluate("(e)=>e.parentElement.open"): record.locator("summary").click()
 return record
def fill(record,label,value): record.get_by_label(label,exact=True).fill(value)
def save(page):
 page.locator("#save").click()
 expect(page.locator("#admin-status")).to_contain_text("draft saved",ignore_case=True)
def preview(page):
 page.locator("#preview").click()
 expect(page.locator("#preview-dialog")).to_be_visible()
 frame=page.frame_locator("#preview-frame")
 expect(frame.locator(".preview-notice")).to_have_text("Draft preview — changes are not published.")
 return frame
def close_preview(page):
 page.locator("#close-preview").click();expect(page.locator("#preview-dialog")).not_to_be_visible()
def mock_state(messages=None):
 return {"owner":False,"draft":None,"public":None,"uploads":[],"messages":messages or [],"password":"mock"}
def setup_mock(page,state):
 backend="https://mock.supabase.co"
 page.route("**/js/config.js",lambda r:r.fulfill(content_type="text/javascript",body='export const CONFIG={supabaseUrl:"https://mock.supabase.co",publishableKey:"sb_publishable_mock_test_key_123456789",contactEnabled:true,turnstileSiteKey:"mock"}'))
 page.route("https://challenges.cloudflare.com/**",lambda r:r.fulfill(content_type="text/javascript",body="window.turnstile={render(){return 1},getResponse(){return 'mock-token'},reset(){}};"))
 def mock(route):
  req=route.request;url=req.url;method=req.method;result=None;code=200
  headers={"access-control-allow-origin":"*","access-control-allow-headers":"*","access-control-allow-methods":"*"}
  if method=="OPTIONS":route.fulfill(status=204,headers=headers);return
  if "/auth/v1/token" in url:
   if req.post_data_json["password"]!=state.get("password","mock"):code=400;result={"error":"invalid credentials"}
   else:state["owner"]=req.post_data_json["email"]=="owner@example.com";result={"access_token":"fake.token","expires_in":3600,"user":{"id":"owner" if state["owner"] else "guest","email":req.post_data_json["email"]}}
  elif url.endswith("/auth/v1/user"):
   if not state["owner"]:code=403;result={"error":"denied"}
   elif method=="PUT":
    assert req.post_data_json["current_password"]==state.get("password","mock")
    state["password"]=req.post_data_json["password"];result={"id":"owner","email":"owner@example.com"}
   else:result={"id":"owner","email":"owner@example.com"}
  elif "/portfolio_admins" in url:result=[{"user_id":"owner"}] if state["owner"] else []
  elif "/portfolio_drafts" in url:
   if method=="POST":state["draft"]=req.post_data_json["data"];code=201
   else:result=[{"data":state["draft"]}] if state["draft"] else []
  elif "/rpc/publish_portfolio_v3" in url:state["draft"]=req.post_data_json["p_draft"];state["public"]=req.post_data_json["p_public"];code=204
  elif "/portfolio_content" in url:result=[{"data":state["public"]}] if state["public"] else []
  elif "/storage/v1/object/public/" in url:route.fulfill(status=200,content_type="application/pdf",body=(ROOT/"assets/profile-summary.pdf").read_bytes(),headers=headers);return
  elif "/storage/v1/object/" in url:state["uploads"].append(url);result={"Key":"asset"}
  elif "/portfolio_messages" in url:
   if method=="GET":result=state["messages"]
   elif method=="PATCH":state["messages"][0]["read_at"]="2026-12-24T01:00:00Z";code=204
   elif method=="DELETE":state["messages"]=[];code=204
  elif "/functions/v1/contact" in url:assert req.post_data_json["turnstileToken"]=="mock-token";result={"ok":True}
  elif "/auth/v1/logout" in url:code=204
  else:code=404;result={"error":"unexpected"}
  route.fulfill(status=code,headers=headers,content_type="application/json",body=json.dumps(result) if result is not None else "")
 page.route(backend+"/**",mock)
def owner_login(page,password="mock"):
 page.locator("#email").fill("owner@example.com")
 page.locator("#password").fill(password)
 page.locator("#login-form button[type=submit]").click()
 expect(page.locator("#dashboard")).to_be_visible()
def run_full_editor(browser):
 context=browser.new_context(viewport={"width":1440,"height":960},accept_downloads=True)
 page=context.new_page();page.on("pageerror",lambda e:errors.append(str(e)));page.on("dialog",lambda d:d.accept())
 page.goto(BASE+"/");expect(page.locator("#hero-name")).to_have_text("Uday Kumar.");expect(page.locator("#owner-link")).to_have_attribute("href","admin/");expect(page.locator("#project-count")).to_have_text("9 projects displayed");page.screenshot(path=str(QA/"public-desktop.png"),full_page=True)
 page.get_by_role("button",name="Generative AI",exact=True).click();expect(page.locator(".project-card")).to_have_count(2)
 page.get_by_role("button",name="All",exact=True).click();page.locator(".project-card details summary").first.click()
 expect(page.locator(".project-card details").first).to_have_attribute("open","")
 page.locator("#theme-toggle").click();expect(page.locator("html")).to_have_attribute("data-theme","dark");page.reload();expect(page.locator("html")).to_have_attribute("data-theme","dark");page.locator("#theme-toggle").click()
 with page.expect_download() as dl:page.get_by_role("link",name="Profile PDF").click()
 assert Path(dl.value.path()).read_bytes().startswith(b"%PDF")
 page.goto(BASE+"/admin/");expect(page.locator("#setup")).to_be_visible();expect(page.locator("#setup-guide")).to_be_visible();page.locator("#setup-guide summary").click();expect(page.locator("#setup-guide")).to_contain_text("YOUR_AUTH_USER_UUID");expect(page.locator("#dashboard")).not_to_be_visible();assert page.locator("#local-start").count()==0;state=mock_state();setup_mock(page,state);page.reload();owner_login(page);expect(page.locator("#publish")).to_be_visible();expect(page.locator("#setup-guide")).not_to_be_visible();page.screenshot(path=str(QA/"studio-overview.png"),full_page=True)
 tab(page,"Profile & resume");fill(page,"Resume PDF","./assets/profile-summary.pdf");page.get_by_label("Resume PDF",exact=True).press("Tab");expect(page.get_by_role("link",name="Open attached PDF")).to_have_attribute("href",BASE+"/assets/profile-summary.pdf");fill(page,"Full name","Uday Kumar Test");fill(page,"Professional headline","Updated Research Engineer");fill(page,"Availability / open to work","Open to research roles");fill(page,"Career objective","Research and innovation")
 tab(page,"Projects");assert page.locator(".edit-record").count()==9
 row=edit_record(page,0);fill(row,"Project title","Private ResearchIQ Test");row.get_by_label("Show on public portfolio",exact=True).uncheck()
 page.get_by_role("button",name="Add item",exact=True).click();row=edit_record(page,9);fill(row,"Project title","New Portfolio Project");fill(row,"Category","Testing");fill(row,"Overview","Automated portfolio test.");fill(row,"Additional screenshots / diagrams (HTTPS URL | alt text, one per line)","./assets/favicon.svg | Screenshot");fill(row,"Performance metrics (value | label, one per line)","95% | Score")
 row.get_by_role("button",name="Duplicate",exact=True).click();expect(page.locator(".edit-record")).to_have_count(11)
 row=edit_record(page,10);row.get_by_role("button",name="Remove",exact=True).click();expect(page.locator(".edit-record")).to_have_count(10)
 row=edit_record(page,9);row.get_by_role("button",name="Move up",exact=True).click();expect(page.locator(".edit-record").nth(8).locator("summary")).to_contain_text("New Portfolio Project")
 page.screenshot(path=str(QA/"studio-projects.png"),full_page=True)
 tab(page,"Experience");fill(edit_record(page),"Role / position","Updated research internship")
 tab(page,"Skills");fill(edit_record(page),"Individual proficiency (skill | level)","Python | Advanced")
 tab(page,"Education");fill(edit_record(page),"CGPA / percentage","Test grade")
 tab(page,"Achievements");fill(edit_record(page),"Issuing organization","Test institute")
 tab(page,"Highlights");fill(edit_record(page,1),"Metric value","3.0×")
 tab(page,"Social links");page.get_by_role("button",name="Add item",exact=True).click();row=edit_record(page,0);fill(row,"Link label","Test site");fill(row,"Link URL","https://example.com/")
 tab(page,"Custom sections");page.get_by_role("button",name="Add item",exact=True).click();row=edit_record(page,0);fill(row,"Section heading","Research publications");fill(row,"Navigation label","Publications");fill(row,"Content (paragraphs)","An example publication.");fill(row,"Bullets / entries (one per line)","Research paper 1")
 tab(page,"Section layout");row=edit_record(page,2);fill(row,"Section heading","Updated work showcase");fill(row,"Navigation label","My work")
 row=edit_record(page,6);row.get_by_label("Show on public portfolio",exact=True).uncheck();row=edit_record(page,8);row.get_by_role("button",name="Move up",exact=True).click()
 tab(page,"Appearance");page.get_by_label("Colour palette",exact=True).select_option("violet");page.get_by_label("Heading font",exact=True).select_option("serif");page.get_by_label("Project card layout",exact=True).select_option("list")
 tab(page,"Website text");fill(page,"Hero primary button text","Explore research");fill(page,"Footer text (blank uses copyright)","Test footer");fill(page,"Contact card heading","Contact me")
 tab(page,"SEO & branding");fill(page,"Brand name (blank uses profile name)","Uday Studio");fill(page,"Website / browser title","Test SEO title");fill(page,"Website favicon","./assets/favicon.svg")
 tab(page,"Media library");page.get_by_role("button",name="Register existing URL").click();row=edit_record(page,0);fill(row,"Asset name","Registered image");fill(row,"Asset URL","https://example.com/photo.png")
 tab(page,"Inbox");expect(page.get_by_text("No messages yet.",exact=True)).to_be_visible()
 # Draft preview receives actual data via same-origin postMessage.
 fr=preview(page);expect(fr.locator("#hero-name")).to_have_text("Uday Kumar Test.");expect(fr.locator("#nav-name")).to_have_text("Uday Studio");expect(fr.locator("#hero-headline")).to_have_text("Updated Research Engineer");expect(fr.locator("#projects h2")).to_have_text("Updated work showcase");expect(fr.get_by_role("heading",name="Research publications")).to_be_visible();expect(fr.locator("#achievements")).not_to_be_visible();expect(fr.get_by_text("Private ResearchIQ Test",exact=True)).to_have_count(0);expect(fr.get_by_text("New Portfolio Project",exact=True)).to_be_visible();expect(fr.locator("#project-grid")).to_have_class("project-grid list");expect(fr.locator("#footer-name")).to_have_text("Test footer")
 page.locator("#preview-mobile").click();expect(page.locator("#preview-frame")).to_have_class("mobile");assert page.locator("#preview-frame").evaluate("(e)=>e.getBoundingClientRect().width")<=390.1;page.screenshot(path=str(QA/"studio-mobile-preview.png"));close_preview(page)
 save(page)
 with page.expect_download() as out:page.locator("#export").click()
 backup=Path(out.value.path());data=json.loads(backup.read_text());assert data["profile"]["name"]=="Uday Kumar Test";assert len(data["projects"])==10
 page.reload();expect(page.locator("#login")).to_be_visible();expect(page.locator("#dashboard")).not_to_be_visible();owner_login(page);tab(page,"Profile & resume");expect(page.get_by_label("Full name",exact=True)).to_have_value("Uday Kumar Test")
 fill(page,"Full name","Unsaved");page.locator("#discard").click();expect(page.get_by_label("Full name",exact=True)).to_have_value("Uday Kumar Test")
 page.locator("#import").set_input_files(str(backup));expect(page.locator("#admin-status")).to_contain_text("Backup imported")
 page.locator("#logout").click();expect(page.locator("#login")).to_be_visible()
 # Private edits are not published to normal visitor page.
 page.goto(BASE+"/");expect(page.locator("#hero-name")).to_have_text("Uday Kumar.")
 mobile=context.new_page()
 mobile.set_viewport_size({"width":390,"height":844});mobile.goto(BASE+"/");mobile.screenshot(path=str(QA/"public-mobile.png"),full_page=True)
 assert mobile.evaluate("document.documentElement.scrollWidth <= innerWidth")
 mobile.locator("#menu-toggle").click();expect(mobile.locator("#nav-links")).to_be_visible();mobile.locator("#nav-links a").first.click();expect(mobile.locator("#nav-links")).not_to_be_visible()
 setup_mock(mobile,state);mobile.goto(BASE+"/admin/");owner_login(mobile);assert mobile.evaluate("document.documentElement.scrollWidth <= innerWidth");mobile.screenshot(path=str(QA/"studio-mobile.png"),full_page=True);mobile.locator("#mobile-tabs").select_option("projects");expect(mobile.locator("#admin-editor h2")).to_have_text("Projects")
 print("PASS actual UI at nested GitHub Pages path: public page, filters/details/theme/PDF, all original 16 admin content tabs, project CRUD, custom sections/ordering, appearance, draft preview desktop/mobile, authenticated draft save/discard/import/export/sign-out, mobile navigation.")
 context.close()

def run_cloud(browser):
 context=browser.new_context(viewport={"width":1440,"height":960},accept_downloads=True)
 page=context.new_page();page.on("pageerror",lambda e:errors.append(str(e)));page.on("dialog",lambda d:d.accept())
 state={"owner":False,"draft":None,"public":None,"uploads":[],"messages":[{"id":"one","name":"Test Sender","email":"test@example.com","subject":"Hello","message":"Test message body","created_at":"2026-12-24T00:00:00Z","read_at":None}]}
 setup_mock(page,state)
 page.goto(BASE+"/admin/")
 page.locator("#email").fill("owner@example.com");page.locator("#password").fill("incorrect");page.locator("#toggle-password").click();expect(page.locator("#password")).to_have_attribute("type","text");page.locator("#toggle-password").click();expect(page.locator("#password")).to_have_attribute("type","password");page.locator("#login-form button[type=submit]").click();expect(page.locator("#login-status")).not_to_have_text("Signing in…");expect(page.locator("#dashboard")).not_to_be_visible();expect(page.locator("#password")).to_have_value("")
 page.locator("#email").fill("other@example.com");page.locator("#password").fill("mock");page.locator("#login-form button[type=submit]").click();expect(page.locator("#login-status")).to_contain_text("not an authorized")
 page.locator("#email").fill("owner@example.com");page.locator("#password").fill("mock");page.locator("#login-form button[type=submit]").click();expect(page.locator("#dashboard")).to_be_visible()
 assert page.evaluate("!JSON.stringify(localStorage).includes('fake.token') && !JSON.stringify(sessionStorage).includes('fake.token')")
 page.evaluate("const realNow=Date.now;Date.now=()=>realNow()+16*60*1000")
 expect(page.locator("#login")).to_be_visible(timeout=5000)
 expect(page.locator("#login-status")).to_contain_text("locked after inactivity")
 expect(page.locator("#dashboard")).not_to_be_visible()
 owner_login(page)
 tab(page,"Profile & resume");fill(page,"Professional headline","Cloud updated");page.get_by_label("Upload Resume PDF",exact=True).set_input_files(str(ROOT/"assets/profile-summary.pdf"));page.get_by_role("button",name="Upload",exact=True).last.click();expect(page.locator("#admin-status")).to_contain_text("Asset uploaded")
 tab(page,"Projects");row=edit_record(page,0);row.get_by_label("Show on public portfolio",exact=True).uncheck();
 # Actual file chooser and gallery attachment flow, with a synthetic PNG fixture.
 with tempfile.TemporaryDirectory() as tmp:
  png=Path(tmp)/"test.png";png.write_bytes(base64.b64decode("iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAQAAAC1HAwCAAAAC0lEQVR42mP8/x8AAwMCAO+aB1sAAAAASUVORK5CYII="))
  row.get_by_label("Upload project screenshots",exact=True).set_input_files(str(png));row.get_by_role("button",name="Upload images",exact=True).click();expect(page.locator("#admin-status")).to_contain_text("Images uploaded");assert "test.png" in row.get_by_label("Additional screenshots / diagrams (HTTPS URL | alt text, one per line)",exact=True).input_value()
 save(page);assert state["draft"] is not None and state["public"] is None
 page.locator("#publish").click();expect(page.locator("#admin-status")).to_contain_text("Published successfully");assert len(state["draft"]["projects"])==9 and len(state["public"]["projects"])==8 and "media" not in state["public"]
 assert len(state["uploads"])==2
 tab(page,"Inbox");expect(page.get_by_text("Hello",exact=True)).to_be_visible();page.get_by_role("button",name="Mark read").click();expect(page.get_by_text("· Read",exact=False)).to_be_visible();page.get_by_role("button",name="Delete",exact=True).click();expect(page.get_by_text("No messages yet.")).to_be_visible()
 # Password rotation from the new security tab. The mock's auth secret is not portfolio data.
 tab(page,"Profile & resume");fill(page,"Professional headline","Unsaved test change")
 tab(page,"Account & security");expect(page.get_by_text("owner@example.com",exact=False)).to_be_visible()
 page.get_by_label("Current password",exact=True).fill("mock")
 page.get_by_label("New password",exact=True).fill("Test-only-blocked-123!")
 page.get_by_label("Confirm new password",exact=True).fill("Test-only-blocked-123!")
 page.get_by_role("button",name="Change password",exact=True).click();expect(page.locator(".account-result")).to_contain_text("Save or discard")
 page.locator("#discard").click();expect(page.locator("#admin-status")).to_contain_text("Unsaved edits discarded.")
 expect(page.get_by_text("owner@example.com",exact=False)).to_be_visible()
 new_password="Test-only-new-pass-123!"
 page.get_by_label("Current password",exact=True).fill("mock")
 page.get_by_label("New password",exact=True).fill(new_password)
 page.get_by_label("Confirm new password",exact=True).fill("different-pass-1234")
 page.get_by_role("button",name="Change password",exact=True).click();expect(page.locator(".account-result")).to_contain_text("do not match")
 page.get_by_label("Confirm new password",exact=True).fill(new_password)
 page.get_by_label("Current password",exact=True).fill("incorrect")
 page.get_by_role("button",name="Change password",exact=True).click();expect(page.locator(".account-result")).to_contain_text("Current password is incorrect")
 assert state.get("password","mock")=="mock"
 page.get_by_label("Current password",exact=True).fill("mock")
 page.get_by_label("New password",exact=True).fill(new_password)
 page.get_by_label("Confirm new password",exact=True).fill(new_password)
 page.get_by_label("Show passwords",exact=True).check();expect(page.locator("#account-next")).to_have_attribute("type","text")
 page.get_by_label("Show passwords",exact=True).uncheck();expect(page.locator("#account-next")).to_have_attribute("type","password")
 page.screenshot(path=str(QA/"studio-account-security.png"))
 page.get_by_role("button",name="Change password",exact=True).click()
 expect(page.locator("#login-status")).to_contain_text("Password changed successfully")
 assert state["password"]==new_password
 assert new_password not in json.dumps(state["draft"]) and new_password not in json.dumps(state["public"])
 page.locator("#email").fill("owner@example.com");page.locator("#password").fill("mock");page.locator("#login-form button[type=submit]").click();expect(page.locator("#login-status")).to_contain_text("Sign-in failed")
 owner_login(page,new_password)
 tab(page,"Profile & resume");expect(page.get_by_label("Professional headline",exact=True)).to_have_value("Cloud updated")
 page.locator("#logout").click();expect(page.get_by_role("heading",name="Owner sign in")).to_be_visible()
 page.goto(BASE+"/");expect(page.locator("#hero-headline")).to_have_text("Cloud updated");expect(page.get_by_role("link",name="Download resume")).to_be_visible();expect(page.locator("#project-count")).to_have_text("8 projects displayed")
 page.locator("#contact-name").fill("Test");page.locator("#contact-email").fill("test@example.com");page.locator("#contact-subject").fill("Test subject");page.locator("#contact-message").fill("Test message of appropriate length");page.get_by_role("button",name="Send message").click();expect(page.locator("#form-result")).to_contain_text("Message received")
 print("PASS mocked cloud UI: deny non-owner, secure owner login, asset upload, private draft, atomic publish, hidden records excluded, inbox, password rotation (mismatch/wrong current/correct current, old password rejected, new password accepted), logout, cloud public rendering and contact submission.")
 context.close()

try:
 with sync_playwright() as p:
  opts={"headless":True,"args":["--no-sandbox","--disable-dev-shm-usage","--disable-gpu"]}
  if os.environ.get("BROWSER_EXECUTABLE"):opts["executable_path"]=os.environ["BROWSER_EXECUTABLE"]
  browser=p.chromium.launch(**opts)
  run_full_editor(browser)
  run_cloud(browser)
  assert not errors,errors
  browser.close()
finally:server.shutdown()
