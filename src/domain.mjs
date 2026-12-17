import {fail,required,number,id,now,words,similarity,completion} from './server.mjs';
export const serviceName="Talent Match";
export const operations=[
  {
    "path": "/api/jobs",
    "title": "Create job",
    "description": "Specify role and comma-delimited required skills.",
    "method": "POST",
    "example": {
      "title": "Mobile Engineer",
      "skills": "Flutter, Kotlin, REST",
      "description": "Build reliable mobile applications."
    }
  },
  {
    "path": "/api/candidates",
    "title": "Add candidate",
    "description": "Record job-relevant skills and professional summary.",
    "method": "POST",
    "example": {
      "name": "Alex Morgan",
      "skills": "Flutter, REST, Dart",
      "summary": "Delivered cross-platform apps."
    }
  },
  {
    "path": "/api/jobs",
    "title": "List jobs",
    "description": "View job identifiers.",
    "method": "GET",
    "example": {}
  },
  {
    "path": "/api/candidates",
    "title": "List candidates",
    "description": "View candidate identifiers.",
    "method": "GET",
    "example": {}
  },
  {
    "path": "/api/match",
    "title": "Match candidates",
    "description": "Compare explicit skills; human review is required.",
    "method": "POST",
    "example": {
      "jobId": "paste-job-id"
    }
  },
  {
    "path": "/api/application",
    "title": "Update application",
    "description": "Record a human-made hiring stage.",
    "method": "POST",
    "example": {
      "jobId": "paste-job-id",
      "candidateId": "paste-candidate-id",
      "status": "review"
    }
  },
  {
    "path": "/api/applications",
    "title": "Pipeline",
    "description": "Inspect application stages.",
    "method": "GET",
    "example": {}
  },
  {
    "path": "/api/summary",
    "title": "Summarise profile",
    "description": "Optional AI summary of supplied professional skills.",
    "method": "POST",
    "example": {
      "candidateId": "paste-candidate-id"
    }
  }
];
export function setup(db){db.exec(`CREATE TABLE IF NOT EXISTS jobs(id TEXT PRIMARY KEY,title TEXT,skills TEXT,description TEXT);CREATE TABLE IF NOT EXISTS candidates(id TEXT PRIMARY KEY,name TEXT,skills TEXT,summary TEXT);CREATE TABLE IF NOT EXISTS applications(id TEXT PRIMARY KEY,job_id TEXT REFERENCES jobs(id),candidate_id TEXT REFERENCES candidates(id),status TEXT, UNIQUE(job_id,candidate_id));`);}
export const handlers={

 'POST /api/jobs':(d,b)=>{const v={id:id(),title:required(b.title,'title'),skills:required(b.skills,'skills'),description:required(b.description,'description')};d.prepare('INSERT INTO jobs VALUES(?,?,?,?)').run(v.id,v.title,v.skills,v.description);return v;},
 'POST /api/candidates':(d,b)=>{const v={id:id(),name:required(b.name,'name'),skills:required(b.skills,'skills'),summary:required(b.summary,'summary')};d.prepare('INSERT INTO candidates VALUES(?,?,?,?)').run(v.id,v.name,v.skills,v.summary);return v;},
 'GET /api/jobs':d=>d.prepare('SELECT * FROM jobs').all(),
 'GET /api/candidates':d=>d.prepare('SELECT * FROM candidates').all(),
 'POST /api/match':(d,b)=>{const j=d.prepare('SELECT * FROM jobs WHERE id=?').get(required(b.jobId,'jobId'));if(!j)fail('Job not found',404);const skills=j.skills.toLowerCase().split(',').map(x=>x.trim()).filter(Boolean);return d.prepare('SELECT * FROM candidates').all().map(c=>{const owned=new Set(c.skills.toLowerCase().split(',').map(x=>x.trim()));const matched=skills.filter(s=>owned.has(s));return {candidateId:c.id,name:c.name,matched,missing:skills.filter(s=>!owned.has(s)),score:Math.round(100*matched.length/Math.max(skills.length,1))};}).sort((a,b)=>b.score-a.score);},
 'POST /api/application':(d,b)=>{const jobId=required(b.jobId,'jobId'),candidateId=required(b.candidateId,'candidateId'),status=required(b.status,'status');if(!['review','interview','offer','closed'].includes(status))fail('Invalid status');if(!d.prepare('SELECT id FROM jobs WHERE id=?').get(jobId)||!d.prepare('SELECT id FROM candidates WHERE id=?').get(candidateId))fail('Job or candidate not found',404);d.prepare('INSERT INTO applications VALUES(?,?,?,?) ON CONFLICT(job_id,candidate_id) DO UPDATE SET status=excluded.status').run(id(),jobId,candidateId,status);return {jobId,candidateId,status};},
 'GET /api/applications':d=>d.prepare('SELECT a.*,j.title,c.name FROM applications a JOIN jobs j ON a.job_id=j.id JOIN candidates c ON a.candidate_id=c.id').all(),
 'POST /api/summary':async(d,b)=>{const c=d.prepare('SELECT * FROM candidates WHERE id=?').get(required(b.candidateId,'candidateId'));if(!c)fail('Candidate not found',404);const x=await completion([{role:'system',content:'Summarize only supplied professional skills; do not infer demographic characteristics or recommend hiring decisions.'},{role:'user',content:JSON.stringify({skills:c.skills,summary:c.summary})}]);return {summary:x?.content||c.summary,mode:x?'provider':'original'};}

};
