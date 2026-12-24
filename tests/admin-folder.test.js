import test from "node:test";
import assert from "node:assert/strict";
import {readFile,access} from "node:fs/promises";
import * as publicApi from "../js/storage.js";
import * as ownerApi from "../admin/auth.js";
test("admin and public modules are separated and Pages deploys the admin folder",async()=>{
 for(const method of ["signIn","signOut","changePassword","getOwnerAccount","saveDraft","publishV3","uploadAsset","listMessages"]){
  assert.equal(typeof ownerApi[method],"function",method);
  assert.equal(publicApi[method],undefined,method+" not exposed by the visitor module");
 }
 assert.equal(typeof publicApi.loadPortfolio,"function");
 assert.equal(typeof publicApi.sendMessage,"function");
 await assert.rejects(access(new URL("../admin.html",import.meta.url)));
 const index=await readFile(new URL("../admin/index.html",import.meta.url),"utf8");
 const visitor=await readFile(new URL("../index.html",import.meta.url),"utf8");
 const workflow=await readFile(new URL("../.github/workflows/pages.yml",import.meta.url),"utf8");
 assert.match(index,/id="login"/);
 assert.match(index,/id="dashboard" hidden/);
 assert.match(index,/id="setup-guide"/);
 assert.match(index,/src="admin.js"/);
 assert.match(visitor,/href="admin\//);
 assert.match(workflow,/cp -r css js assets admin public\//);
});
