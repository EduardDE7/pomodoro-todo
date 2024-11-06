<?php
include_once '../../config/cors.php';
include_once '../../config/Database.php';
include_once '../../models/Task.php';
include_once '../../utils/SessionManager.php';

$database = new Database();
$db = $database->getConnection();

$task = new Task($db);
$user_id = SessionManager::getCurrentUserId();

if (!$user_id) {
  http_response_code(401);
  echo json_encode(array("message" => "Unauthorized"));
  exit();
}

$task->user_id = $user_id;
$result = $task->read();
$num = $result->rowCount();

if ($num > 0) {
  $tasks_arr = array();
  while ($row = $result->fetch(PDO::FETCH_ASSOC)) {
    extract($row);
    $task_item = array(
      'id' => $id,
      'title' => $title,
      'description' => $description,
      'status' => $status,
      'is_focused' => $is_focused,
      'position' => $position,
      'tags' => $tags ? explode(',', $tags) : []
    );
    array_push($tasks_arr, $task_item);
  }
  http_response_code(200);
  echo json_encode($tasks_arr);
} else {
  http_response_code(200);
  echo json_encode([]);
}
