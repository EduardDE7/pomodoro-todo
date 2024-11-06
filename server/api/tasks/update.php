<?php
include_once '../../config/cors.php';
include_once '../../config/Database.php';
include_once '../../models/Task.php';
include_once '../../utils/SessionManager.php';

$database = new Database();
$db = $database->getConnection();

$task = new Task($db);
$data = json_decode(file_get_contents("php://input"));

if (!empty($data->id)) {
  $user_id = SessionManager::getCurrentUserId();
  if (!$user_id) {
    http_response_code(401);
    echo json_encode(array("message" => "Unauthorized"));
    exit();
  }

  $task->id = $data->id;
  $task->user_id = $user_id;

  if (!$task->verifyOwnership()) {
    http_response_code(403);
    echo json_encode(array("message" => "Access denied"));
    exit();
  }

  $updateData = array();
  if (isset($data->title)) $updateData['title'] = $data->title;
  if (isset($data->description)) $updateData['description'] = $data->description;
  if (isset($data->status)) $updateData['status'] = $data->status;
  if (isset($data->is_focused)) $updateData['is_focused'] = $data->is_focused;
  if (isset($data->position)) $updateData['position'] = $data->position;

  if ($task->update($updateData)) {
    http_response_code(200);
    echo json_encode(array(
      "message" => "Task updated successfully",
      "id" => $task->id,
      "status" => $data->status ?? null
    ));
  } else {
    http_response_code(503);
    echo json_encode(array("message" => "Unable to update task"));
  }
} else {
  http_response_code(400);
  echo json_encode(array("message" => "Unable to update task. ID is missing."));
}
