#![cfg_attr(
    all(not(debug_assertions), target_os = "windows"),
    windows_subsystem = "windows"
)]

use rusqlite::{Connection, Result as SqlResult};
use serde::{Deserialize, Serialize};
use std::fs;
use std::path::PathBuf;
use std::sync::Mutex;
use base64::{engine::general_purpose::STANDARD as BASE64, Engine as _};
use tauri::{Manager, State};

#[derive(Debug, Serialize, Deserialize, Clone)]
struct Member {
    id: Option<i64>,
    registration_no: String,
    name: String,
    phone: String,
    id_card: String,
    joining_date: String,
    ending_date: String,
    payment_status: String,
    picture_path: Option<String>,
    picture_data: Option<String>,
    total_months: i32,
    lifetime_access: bool,
}

#[derive(Debug, Serialize, Deserialize)]
struct AttendanceRecord {
    id: Option<i64>,
    member_id: i64,
    date: String,
    present: bool,
}

#[derive(Debug, Serialize)]
struct DashboardStats {
    total_members: i32,
    active_members: i32,
    expired_members: i32,
    lifetime_members: i32,
}

struct AppState {
    db: Mutex<Connection>,
    app_dir: PathBuf,
}

fn get_app_data_dir(app_handle: &tauri::AppHandle) -> PathBuf {
    app_handle
        .path_resolver()
        .app_data_dir()
        .expect("Failed to get app data directory")
}

fn initialize_database(conn: &Connection) -> SqlResult<()> {
    conn.execute(
        "CREATE TABLE IF NOT EXISTS members (
            id INTEGER PRIMARY KEY AUTOINCREMENT,
            registration_no TEXT NOT NULL UNIQUE,
            name TEXT NOT NULL,
            phone TEXT NOT NULL,
            id_card TEXT NOT NULL,
            joining_date TEXT NOT NULL,
            ending_date TEXT NOT NULL,
            payment_status TEXT NOT NULL,
            picture_path TEXT,
            total_months INTEGER NOT NULL,
            lifetime_access INTEGER NOT NULL DEFAULT 0
        )",
        [],
    )?;

    conn.execute(
        "CREATE TABLE IF NOT EXISTS attendance (
            id INTEGER PRIMARY KEY AUTOINCREMENT,
            member_id INTEGER NOT NULL,
            date TEXT NOT NULL,
            present INTEGER NOT NULL DEFAULT 1,
            FOREIGN KEY(member_id) REFERENCES members(id) ON DELETE CASCADE
        )",
        [],
    )?;

    Ok(())
}

#[tauri::command]
fn save_member_picture(
    image_data: String,
    filename: String,
    state: State<AppState>,
) -> Result<String, String> {
    use base64::{engine::general_purpose::STANDARD as BASE64, Engine as _};
    
    // Create images directory if it doesn't exist
    let images_dir = state.app_dir.join("images");
    fs::create_dir_all(&images_dir)
        .map_err(|e| format!("Failed to create images directory: {}", e))?;
    
    // Decode base64 image data
    let image_bytes = BASE64
        .decode(&image_data)
        .map_err(|e| format!("Failed to decode image data: {}", e))?;
    
    // Save the image file
    let file_path = images_dir.join(&filename);
    fs::write(&file_path, image_bytes)
        .map_err(|e| format!("Failed to write image file: {}", e))?;
    
    // Return the file path as a string that can be used by the frontend
    file_path
        .to_str()
        .ok_or_else(|| "Failed to convert path to string".to_string())
        .map(|s| s.to_string())
}

#[tauri::command]
fn add_member(member: Member, state: State<AppState>) -> Result<i64, String> {
    let db = state.db.lock().unwrap();
    
    db.execute(
        "INSERT INTO members (registration_no, name, phone, id_card, joining_date, ending_date, 
         payment_status, picture_path, total_months, lifetime_access) 
         VALUES (?1, ?2, ?3, ?4, ?5, ?6, ?7, ?8, ?9, ?10)",
        rusqlite::params![
            member.registration_no,
            member.name,
            member.phone,
            member.id_card,
            member.joining_date,
            member.ending_date,
            member.payment_status,
            member.picture_path,
            member.total_months,
            if member.lifetime_access { 1 } else { 0 },
        ],
    )
    .map_err(|e| e.to_string())?;

    Ok(db.last_insert_rowid())
}

#[tauri::command]
fn get_all_members(state: State<AppState>) -> Result<Vec<Member>, String> {
    let db = state.db.lock().unwrap();
    
    let mut stmt = db
        .prepare("SELECT id, registration_no, name, phone, id_card, joining_date, ending_date, 
                  payment_status, picture_path, total_months, lifetime_access FROM members ORDER BY id DESC")
        .map_err(|e| e.to_string())?;

    let members = stmt
        .query_map([], |row| {
            let picture_path: Option<String> = row.get(8)?;
            let picture_data = if let Some(ref path) = picture_path {
                if std::path::Path::new(path).exists() {
                    match fs::read(path) {
                        Ok(bytes) => {
                            use base64::{engine::general_purpose::STANDARD as BASE64, Engine as _};
                            Some(format!("data:image/png;base64,{}", BASE64.encode(&bytes)))
                        }
                        Err(_) => None,
                    }
                } else {
                    None
                }
            } else {
                None
            };
            
            Ok(Member {
                id: Some(row.get(0)?),
                registration_no: row.get(1)?,
                name: row.get(2)?,
                phone: row.get(3)?,
                id_card: row.get(4)?,
                joining_date: row.get(5)?,
                ending_date: row.get(6)?,
                payment_status: row.get(7)?,
                picture_path,
                picture_data,
                total_months: row.get(9)?,
                lifetime_access: row.get::<_, i32>(10)? == 1,
            })
        })
        .map_err(|e| e.to_string())?
        .collect::<Result<Vec<_>, _>>()
        .map_err(|e| e.to_string())?;

    Ok(members)
}

#[tauri::command]
fn search_members(query: String, state: State<AppState>) -> Result<Vec<Member>, String> {
    let db = state.db.lock().unwrap();
    let search_pattern = format!("%{}%", query);
    
    let mut stmt = db
        .prepare("SELECT id, registration_no, name, phone, id_card, joining_date, ending_date, 
                  payment_status, picture_path, total_months, lifetime_access FROM members 
                  WHERE name LIKE ?1 OR phone LIKE ?1 OR registration_no LIKE ?1 ORDER BY id DESC")
        .map_err(|e| e.to_string())?;

    let members = stmt
        .query_map([&search_pattern], |row| {
            let picture_path: Option<String> = row.get(8)?;
            let picture_data = if let Some(ref path) = picture_path {
                if std::path::Path::new(path).exists() {
                    match fs::read(path) {
                        Ok(bytes) => {
                            let mime_type = if path.ends_with(".jpg") || path.ends_with(".jpeg") {
                                "image/jpeg"
                            } else if path.ends_with(".png") {
                                "image/png"
                            } else if path.ends_with(".gif") {
                                "image/gif"
                            } else if path.ends_with(".webp") {
                                "image/webp"
                            } else {
                                "image/png" // default
                            };
                            Some(format!("data:{};base64,{}", mime_type, BASE64.encode(&bytes)))
                        }
                        Err(_) => None,
                    }
                } else {
                    None
                }
            } else {
                None
            };
            
            Ok(Member {
                id: Some(row.get(0)?),
                registration_no: row.get(1)?,
                name: row.get(2)?,
                phone: row.get(3)?,
                id_card: row.get(4)?,
                joining_date: row.get(5)?,
                ending_date: row.get(6)?,
                payment_status: row.get(7)?,
                picture_path,
                picture_data,
                total_months: row.get(9)?,
                lifetime_access: row.get::<_, i32>(10)? == 1,
            })
        })
        .map_err(|e| e.to_string())?
        .collect::<Result<Vec<_>, _>>()
        .map_err(|e| e.to_string())?;

    Ok(members)
}

#[tauri::command]
fn update_member(member: Member, state: State<AppState>) -> Result<(), String> {
    let db = state.db.lock().unwrap();
    
    db.execute(
        "UPDATE members SET registration_no = ?1, name = ?2, phone = ?3, id_card = ?4, 
         joining_date = ?5, ending_date = ?6, payment_status = ?7, picture_path = ?8, 
         total_months = ?9, lifetime_access = ?10 WHERE id = ?11",
        rusqlite::params![
            member.registration_no,
            member.name,
            member.phone,
            member.id_card,
            member.joining_date,
            member.ending_date,
            member.payment_status,
            member.picture_path,
            member.total_months,
            if member.lifetime_access { 1 } else { 0 },
            member.id,
        ],
    )
    .map_err(|e| e.to_string())?;

    Ok(())
}

#[tauri::command]
fn delete_member(id: i64, state: State<AppState>) -> Result<(), String> {
    let db = state.db.lock().unwrap();
    
    db.execute("DELETE FROM members WHERE id = ?1", [id])
        .map_err(|e| e.to_string())?;

    Ok(())
}

#[tauri::command]
fn mark_attendance(member_id: i64, date: String, state: State<AppState>) -> Result<(), String> {
    let db = state.db.lock().unwrap();
    
    // Check if attendance already exists for this date
    let count: i64 = db
        .query_row(
            "SELECT COUNT(*) FROM attendance WHERE member_id = ?1 AND date = ?2",
            [member_id.to_string(), date.clone()],
            |row| row.get(0),
        )
        .unwrap_or(0);

    if count > 0 {
        return Err("Attendance already marked for this date".to_string());
    }

    db.execute(
        "INSERT INTO attendance (member_id, date, present) VALUES (?1, ?2, 1)",
        rusqlite::params![member_id, date],
    )
    .map_err(|e| e.to_string())?;

    Ok(())
}

#[tauri::command]
fn get_member_attendance(member_id: i64, state: State<AppState>) -> Result<Vec<AttendanceRecord>, String> {
    let db = state.db.lock().unwrap();
    
    let mut stmt = db
        .prepare("SELECT id, member_id, date, present FROM attendance WHERE member_id = ?1 ORDER BY date DESC")
        .map_err(|e| e.to_string())?;

    let records = stmt
        .query_map([member_id], |row| {
            Ok(AttendanceRecord {
                id: Some(row.get(0)?),
                member_id: row.get(1)?,
                date: row.get(2)?,
                present: row.get::<_, i32>(3)? == 1,
            })
        })
        .map_err(|e| e.to_string())?
        .collect::<Result<Vec<_>, _>>()
        .map_err(|e| e.to_string())?;

    Ok(records)
}

#[tauri::command]
fn get_dashboard_stats(state: State<AppState>) -> Result<DashboardStats, String> {
    let db = state.db.lock().unwrap();
    
    let total_members: i32 = db
        .query_row("SELECT COUNT(*) FROM members", [], |row| row.get(0))
        .unwrap_or(0);

    let current_date = chrono::Local::now().format("%Y-%m-%d").to_string();
    
    let active_members: i32 = db
        .query_row(
            "SELECT COUNT(*) FROM members WHERE ending_date >= ?1 OR lifetime_access = 1",
            [current_date.clone()],
            |row| row.get(0),
        )
        .unwrap_or(0);

    let expired_members: i32 = db
        .query_row(
            "SELECT COUNT(*) FROM members WHERE ending_date < ?1 AND lifetime_access = 0",
            [current_date],
            |row| row.get(0),
        )
        .unwrap_or(0);

    let lifetime_members: i32 = db
        .query_row("SELECT COUNT(*) FROM members WHERE lifetime_access = 1", [], |row| row.get(0))
        .unwrap_or(0);

    Ok(DashboardStats {
        total_members,
        active_members,
        expired_members,
        lifetime_members,
    })
}

#[tauri::command]
fn get_app_path(state: State<AppState>) -> Result<String, String> {
    Ok(state.app_dir.to_string_lossy().to_string())
}

#[tauri::command]
fn get_attendance_by_date(date: String, state: State<AppState>) -> Result<Vec<i64>, String> {
    let db = state.db.lock().unwrap();
    
    let mut stmt = db
        .prepare("SELECT member_id FROM attendance WHERE date = ?1 AND present = 1")
        .map_err(|e| e.to_string())?;

    let member_ids = stmt
        .query_map([date], |row| row.get::<_, i64>(0))
        .map_err(|e| e.to_string())?
        .collect::<Result<Vec<_>, _>>()
        .map_err(|e| e.to_string())?;

    Ok(member_ids)
}

#[tauri::command]
fn get_complete_attendance_history(memberId: i64, state: State<AppState>) -> Result<Vec<AttendanceRecord>, String> {
    use chrono::{NaiveDate, Duration};
    
    let db = state.db.lock().unwrap();
    
    // Get member joining date
    let joining_date: String = db
        .query_row(
            "SELECT joining_date FROM members WHERE id = ?1",
            [memberId],
            |row| row.get(0),
        )
        .map_err(|e| e.to_string())?;
    
    let start_date = NaiveDate::parse_from_str(&joining_date, "%Y-%m-%d")
        .map_err(|e| format!("Failed to parse joining date: {}", e))?;
    
    let current_date = chrono::Utc::now().date_naive();
    let mut records = Vec::new();
    
    // Get all attendance records for this member
    let mut stmt = db
        .prepare("SELECT date, present FROM attendance WHERE member_id = ?1")
        .map_err(|e| e.to_string())?;
    
    let attendance_map: std::collections::HashMap<String, bool> = stmt
        .query_map([memberId], |row| {
            Ok((row.get::<_, String>(0)?, row.get::<_, i32>(1)? == 1))
        })
        .map_err(|e| e.to_string())?
        .collect::<Result<std::collections::HashMap<_, _>, _>>()
        .map_err(|e| e.to_string())?;
    
    // Generate records for each day from joining date to current date
    let mut date = start_date;
    while date <= current_date {
        let date_str = date.format("%Y-%m-%d").to_string();
        let present = *attendance_map.get(&date_str).unwrap_or(&false);
        
        records.push(AttendanceRecord {
            id: None,
            member_id: memberId,
            date: date_str,
            present,
        });
        
        date = date + Duration::days(1);
    }
    
    Ok(records)
}

fn main() {
    tauri::Builder::default()
        .setup(|app| {
            let app_dir = get_app_data_dir(&app.handle());
            fs::create_dir_all(&app_dir).expect("Failed to create app data directory");
            
            let images_dir = app_dir.join("images");
            fs::create_dir_all(&images_dir).expect("Failed to create images directory");
            
            let db_path = app_dir.join("gym_management.db");
            let conn = Connection::open(&db_path).expect("Failed to open database");
            
            initialize_database(&conn).expect("Failed to initialize database");
            
            app.manage(AppState {
                db: Mutex::new(conn),
                app_dir,
            });
            
            Ok(())
        })
        .invoke_handler(tauri::generate_handler![
            add_member,
            get_all_members,
            search_members,
            update_member,
            delete_member,
            mark_attendance,
            get_member_attendance,
            get_dashboard_stats,
            get_app_path,
            save_member_picture,
            get_attendance_by_date,
            get_complete_attendance_history,
        ])
        .run(tauri::generate_context!())
        .expect("error while running tauri application");
}
