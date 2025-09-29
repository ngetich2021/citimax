"use client";

import { usePermissions } from "@/hooks/use-permissions";
import { Loader2 } from "lucide-react";
import { ReactNode } from "react";

interface PermissionGuardProps {
  /**
   * The permission key(s) required to view the children
   */
  permissions: string | string[];
  
  /**
   * Whether the user needs all permissions (true) or any permission (false)
   * @default false
   */
  requireAll?: boolean;
  
  /**
   * Children to render if permission is granted
   */
  children: ReactNode;
  
  /**
   * Fallback component to render if permission is denied
   */
  fallback?: ReactNode;
  
  /**
   * Loading component to render while checking permissions
   */
  loading?: ReactNode;
}

/**
 * PermissionGuard Component
 * 
 * A component that conditionally renders its children based on user permissions.
 * 
 * @example
 * ```tsx
 * <PermissionGuard permissions="can_view_customers">
 *   <CustomerList />
 * </PermissionGuard>
 * ```
 * 
 * @example
 * ```tsx
 * <PermissionGuard 
 *   permissions={["can_create_users", "can_manage_roles"]} 
 *   requireAll={true}
 * >
 *   <UserManagement />
 * </PermissionGuard>
 * ```
 */
export function PermissionGuard({
  permissions,
  requireAll = false,
  children,
  fallback = (
    <div className="flex flex-col items-center justify-center h-64 space-y-4">
      <h2 className="text-2xl font-bold">Access Denied</h2>
      <p className="text-gray-500 text-center">
        You do not have permission to view this content.<br />
        Please contact your administrator to request access.
      </p>
    </div>
  ),
  loading = (
    <div className="flex items-center justify-center h-64">
      <Loader2 className="h-8 w-8 animate-spin" />
    </div>
  )
}: PermissionGuardProps) {
  const { hasPermission, hasAnyPermission, hasAllPermissions } = usePermissions();
  
  // If permissions is a string, convert to array
  const permissionArray = Array.isArray(permissions) ? permissions : [permissions];
  
  // Check if user has required permissions
  let hasRequiredPermissions = false;
  
  if (requireAll) {
    hasRequiredPermissions = hasAllPermissions(permissionArray);
  } else {
    hasRequiredPermissions = hasAnyPermission(permissionArray);
  }
  
  // Render loading state if permission check is not yet complete
  // In this implementation, we're assuming the permission check is synchronous
  // but in a more complex implementation, you might want to check for loading states
  
  // Render children if user has required permissions, otherwise render fallback
  return hasRequiredPermissions ? <>{children}</> : <>{fallback}</>;
}