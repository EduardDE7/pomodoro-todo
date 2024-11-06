<?php
include_once '../../config/cors.php';
include_once '../../config/Database.php';
include_once '../../models/Task.php';
include_once '../../utils/SessionManager.php';

$database = new Database();
$db = $database->getConnection();

$task = new Task($db);

$task->id = isset($_GET['id']) ? $_GET['id'] : die();
$task->user_id = SessionManager::getCurrentUserId();

if (!$task->verifyOwnership()) {
  http_response_code(403);
  echo json_encode(array("message" => "Access denied"));
  exit();
}

if ($task->delete()) {
  http_response_code(200);
  echo json_encode(array("message" => "Task deleted successfully"));
} else {
  http_response_code(503);
  echo json_encode(array("message" => "Unable to delete task"));
}
