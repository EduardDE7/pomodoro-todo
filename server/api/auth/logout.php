<?php
include_once '../../config/cors.php';

session_start();
session_destroy();

http_response_code(200);
echo json_encode(array("message" => "Logged out successfully"));
