<?php
class SessionManager
{
  public static function getCurrentUserId()
  {
    if (session_status() === PHP_SESSION_NONE) {
      session_start();
    }
    return $_SESSION['user_id'] ?? null;
  }

  public static function isAuthenticated()
  {
    return self::getCurrentUserId() !== null;
  }
}
