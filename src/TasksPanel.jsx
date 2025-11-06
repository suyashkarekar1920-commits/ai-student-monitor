import React, { useEffect, useState } from 'react'

const STORAGE_KEY = 'asm_tasks_v1'

export default function TasksPanel() {
  const [tasks, setTasks] = useState([])
  const [text, setText] = useState('')

  useEffect(()=>{
    const raw = localStorage.getItem(STORAGE_KEY)
    if (raw) setTasks(JSON.parse(raw))
  }, [])

  useEffect(()=> {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(tasks))
  }, [tasks])

  function addTask() {
    if (!text.trim()) return
    setTasks(t => [{id:Date.now(), text:text.trim(), done:false}, ...t])
    setText('')
  }
  function toggle(id){
    setTasks(t => t.map(x => x.id===id ? {...x, done:!x.done} : x))
  }
  function remove(id){
    setTasks(t => t.filter(x=>x.id!==id))
  }

  return (
    <div>
      <div style={{display:'flex', gap:8}}>
        <input value={text} onChange={(e)=>setText(e.target.value)} placeholder="Add a study task" style={{flex:1, padding:8, borderRadius:8, border:'1px solid rgba(255,255,255,0.04)', background:'transparent', color:'#e6eef8'}} />
        <button className="btn" onClick={addTask}>Add</button>
      </div>

      <div className="tasks" style={{marginTop:10}}>
        {tasks.length===0 ? <div className="small">No tasks yet — add one!</div> : tasks.map(t => (
          <div key={t.id} className="task-row">
            <div style={{display:'flex', gap:8, alignItems:'center', flex:1}}>
              <input type="checkbox" checked={t.done} onChange={()=>toggle(t.id)}/>
              <div style={{textDecoration: t.done ? 'line-through' : 'none'}}>{t.text}</div>
            </div>
            <div style={{display:'flex', gap:8}}>
              <button className="btn ghost" onClick={()=>remove(t.id)}>Delete</button>
            </div>
          </div>
        ))}
      </div>
    </div>
  )
}
