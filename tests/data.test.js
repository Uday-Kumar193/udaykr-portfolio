import test from "node:test";
import assert from "node:assert/strict";
import {DEFAULT_DATA} from "../js/data.js";
import {CONFIG} from "../js/config.js";
import {validEmail,splitLines,splitTags} from "../js/utils.js";
test("source data retains all verified projects and experience",()=>{
 assert.equal(DEFAULT_DATA.profile.name,"Uday Kumar");
 assert.equal(DEFAULT_DATA.projects.length,9);
 assert.equal(DEFAULT_DATA.experience.length,2);
 assert.equal(DEFAULT_DATA.projects.filter(p=>p.featured).length,1);
 assert.equal(new Set(DEFAULT_DATA.projects.map(p=>p.id)).size,9);
 assert.equal(DEFAULT_DATA.projects[0].metrics[0].value,"883");
 assert.equal(DEFAULT_DATA.projects.find(p=>p.id==="compression").metrics[1].value,"90.3%");
});
test("default settings contain no service credentials",()=>{
 assert.equal(CONFIG.supabaseUrl,"");assert.equal(CONFIG.publishableKey,"");assert.equal(CONFIG.contactEnabled,false);
});
test("form helpers sanitize whitespace",()=>{
 assert.deepEqual(splitLines("a\n \nb "),["a","b"]);assert.deepEqual(splitTags("a, b, "),["a","b"]);assert.equal(validEmail("x@example.com"),true);assert.equal(validEmail("bad address"),false);
});
