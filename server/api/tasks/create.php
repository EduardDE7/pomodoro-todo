<?php
include_once '../../config/cors.php';
include_once '../../config/Database.php';
include_once '../../models/Task.php';
include_once '../../utils/SessionManager.php';

$database = new Database();
$db = $database->getConnection();

$task = new Task($db);

$data = json_decode(file_get_contents("php://input"));

if (!empty($data->title)) {
  $user_id = SessionManager::getCurrentUserId();
  if (!$user_id) {
    http_response_code(401);
    echo json_encode(array("message" => "Unauthorized"));
    exit();
  }

  $task->user_id = $user_id;
  $task->title = $data->title;
  $task->description = $data->description ?? '';
  $task->status = $data->status ?? 'todo';
  $task->position = $data->position ?? 0;

  $task_id = $task->create();
  if ($task_id) {
    http_response_code(201);
    echo json_encode(array(
      "message" => "Task created successfully",
      "id" => $task_id,
      "title" => $task->title,
      "description" => $task->description,
      "status" => $task->status,
      "position" => $task->position,
      "is_focused" => false,
      "tags" => []
    ));
  } else {
    http_response_code(503);
    echo json_encode(array("message" => "Unable to create task."));
  }
} else {
  http_response_code(400);
  echo json_encode(array("message" => "Unable to create task. Data is incomplete."));
}
